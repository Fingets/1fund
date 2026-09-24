import { createPublicClient } from "@/utils/backend/public";
import { campaignImages } from "@/utils/campaign-images";
import { hasUsableBackendEnv } from "@/utils/backend/public-env";
import type { LandingStats } from "@/constants/landing-stats";
import type { SitemapCampaign } from "@/utils/seo";

/**
 * Server-side reads for the public landing page (anon RLS, cookie-less client).
 * `app/page.tsx` renders via ISR; admin moderation writes revalidate it
 * on-demand so takedowns stay immediate (ADR-020).
 *
 * Reservation-era semantics: no money is collected, so every "progress"
 * number here is RESERVED SUPPORTER INTEREST (the `campaign_stats`
 * view over `campaign_reservations`), never "funds raised".
 *
 * Guarded by hasUsableBackendEnv(): dummy-env builds short-circuit to empty
 * data; with usable env a failed read THROWS — under ISR a throwing
 * revalidation keeps serving the last good page instead of publishing an
 * empty marketplace.
 */

export type LandingCampaign = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  imageUrl: string | null;
  category: string | null;
  fundingGoal: number;
  deadline: string;
  createdAt: string;
  tags: string[];
  /** Total active reserved interest (UZS) from campaign_stats. */
  reservedInterest: number;
  /** Distinct supporters with an active reservation. */
  reserversCount: number;
  /** reservedInterest as % of the funding goal (rounded, ≥ 0). */
  interestPercent: number;
};

export type LandingTestimonial = {
  id: string;
  name: string;
  role: "Supporter" | "Creator";
  projectSupported: string;
  feedback: string;
};

export type LandingData = {
  /** Active campaigns with the most reserved interest (max 4). */
  featured: LandingCampaign[];
  /** The single spotlight campaign (highest interest, still running). */
  spotlight: LandingCampaign | null;
  /** Active campaigns by newest created_at (max 8) for the launch ticker. */
  recentlyLaunched: LandingCampaign[];
  testimonials: LandingTestimonial[];
  /** Active-campaign count per category (for the categories grid). */
  categoryCounts: Record<string, number>;
  stats: LandingStats;
  /** Publicly routable campaigns (active/successful/ended) for JSON-LD. */
  seoCampaigns: { slug: string; name: string }[];
};

const EMPTY: LandingData = {
  featured: [],
  spotlight: null,
  recentlyLaunched: [],
  testimonials: [],
  categoryCounts: {},
  stats: { liveProjects: 0, supporters: 0, reservedInterest: 0 },
  seoCampaigns: [],
};

export async function getLandingData(): Promise<LandingData> {
  if (!hasUsableBackendEnv()) return EMPTY;
  const backend = createPublicClient();

  const [
    campaignsRes,
    interestRes,
    testimonialsRes,
    supportersRes,
    publicRefsRes,
  ] = await Promise.all([
    backend
      .from("campaigns")
      .select(
        "id, slug, name, short_description, category, funding_goal, deadline, created_at, tags, image_urls, thumbnail_url",
      )
      .eq("status", "active"),
    backend
      .from("campaign_stats")
      .select("campaign_id, funds_raised, backers_count"),
    backend
      .from("testimonials")
      .select("id, name, role, project_supported, feedback")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
    backend.rpc("public_registered_supporter_count"),
    backend
      .from("campaigns")
      .select("slug, name")
      .in("status", ["active", "successful", "ended"]),
  ]);
  // A failed read throws (never renders as an empty landing) — ISR keeps
  // serving the previous good render while revalidation fails.
  for (const res of [
    campaignsRes,
    interestRes,
    testimonialsRes,
    supportersRes,
    publicRefsRes,
  ]) {
    if (res.error) throw res.error;
  }
  const activeCampaigns = campaignsRes.data;
  const interestRows = interestRes.data;
  const testimonialRows = testimonialsRes.data;
  const supportersCount = supportersRes.data;
  const publicRefs = publicRefsRes.data;

  const interestByCampaign = new Map(
    (interestRows ?? []).map((r) => [
      r.campaign_id,
      {
        amount: Number(r.funds_raised ?? 0),
        count: Number(r.backers_count ?? 0),
      },
    ]),
  );

  const campaigns: LandingCampaign[] = (activeCampaigns ?? []).map((c) => {
    const interest = interestByCampaign.get(c.id) ?? { amount: 0, count: 0 };
    const goal = Number(c.funding_goal);
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      shortDescription: c.short_description,
      imageUrl: campaignImages(c.image_urls, c.thumbnail_url)[0] ?? null,
      category: c.category,
      fundingGoal: goal,
      deadline: c.deadline,
      createdAt: c.created_at,
      tags: Array.isArray(c.tags) ? (c.tags as string[]) : [],
      reservedInterest: interest.amount,
      reserversCount: interest.count,
      interestPercent:
        goal > 0 ? Math.max(0, Math.round((interest.amount / goal) * 100)) : 0,
    };
  });

  const byInterest = [...campaigns].sort(
    (a, b) =>
      b.reservedInterest - a.reservedInterest ||
      +new Date(b.createdAt) - +new Date(a.createdAt),
  );

  // Spotlight: the running campaign with the most momentum (goal not yet
  // fully reserved); falls back to the top campaign overall.
  const now = Date.now();
  const running = byInterest.filter(
    (c) => new Date(c.deadline).getTime() > now && c.interestPercent < 100,
  );
  const spotlight = running[0] ?? byInterest[0] ?? null;

  const recentlyLaunched = [...campaigns]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 8);

  const categoryCounts: Record<string, number> = {};
  for (const c of campaigns) {
    if (c.category) {
      categoryCounts[c.category] = (categoryCounts[c.category] ?? 0) + 1;
    }
  }

  // Platform-wide reserved interest (all campaigns, active reservations only —
  // the view already filters to status='active' reservations).
  const totalReservedInterest = (interestRows ?? []).reduce(
    (sum, r) => sum + Number(r.funds_raised ?? 0),
    0,
  );

  return {
    featured: byInterest.slice(0, 4),
    spotlight,
    recentlyLaunched,
    testimonials: (testimonialRows ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role,
      projectSupported: row.project_supported,
      feedback: row.feedback,
    })),
    categoryCounts,
    stats: {
      liveProjects: campaigns.length,
      supporters: Number(supportersCount ?? 0),
      reservedInterest: totalReservedInterest,
    },
    seoCampaigns: publicRefs ?? [],
  };
}

/**
 * Publicly routable campaign slugs (active/successful/ended — matching what
 * the public /campaigns/[slug] page will actually render) for the sitemap.
 */
export async function listPublicCampaignSlugs(): Promise<string[]> {
  if (!hasUsableBackendEnv()) return [];
  const backend = createPublicClient();
  const { data, error } = await backend
    .from("campaigns")
    .select("slug")
    .in("status", ["active", "successful", "ended"]);
  // A failed read must NOT serve an empty sitemap — dropping every campaign
  // URL reads as a deindex signal to crawlers. Throw so the sitemap request
  // 500s and the crawler retries later instead.
  if (error) throw error;
  return (data ?? []).map((r) => r.slug);
}

/**
 * The same publicly routable campaigns as listPublicCampaignSlugs, with
 * updated_at, so the sitemap can state a true lastModified per URL.
 */
export async function listPublicCampaignSitemapEntries(): Promise<
  SitemapCampaign[]
> {
  if (!hasUsableBackendEnv()) return [];
  const backend = createPublicClient();
  const { data, error } = await backend
    .from("campaigns")
    .select("slug, updated_at")
    .in("status", ["active", "successful", "ended"]);
  // Same rule as above: a failed read throws rather than serving a sitemap
  // with every campaign missing.
  if (error) throw error;
  return (data ?? []).map((r) => ({ slug: r.slug, updatedAt: r.updated_at }));
}
