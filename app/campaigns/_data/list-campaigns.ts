/**
 * Server-side read for the public campaign catalogue (anon RLS, cookie-less
 * client — same posture as app/_data/landing.ts). Returns every publicly
 * routable campaign (active/successful/ended per migration 0029) with its
 * reserved-interest aggregates.
 *
 * Reservation-era semantics: "progress" numbers are RESERVED SUPPORTER
 * INTEREST (campaign_interest_stats), never money collected.
 *
 * A failed read THROWS (the route renders the error boundary) — an outage
 * must not render as an empty marketplace.
 */

import { createPublicClient } from "@/utils/supabase/public";

const hasSupabaseEnv = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

export type CatalogueCampaign = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  category: string | null;
  fundingGoal: number;
  deadline: string;
  createdAt: string;
  /** Stored lifecycle status (active/successful/ended only on this surface) */
  status: string;
  /** First gallery image, else the thumbnail, else null */
  imageUrl: string | null;
  reservedInterest: number;
  reserversCount: number;
  interestPercent: number;
};

export async function listCatalogueCampaigns(): Promise<CatalogueCampaign[]> {
  if (!hasSupabaseEnv()) return [];
  const supabase = createPublicClient();

  const [campaignsRes, interestRes] = await Promise.all([
    supabase
      .from("campaigns")
      .select(
        "id, slug, name, short_description, category, funding_goal, deadline, created_at, status, image_urls, thumbnail_url",
      )
      .in("status", ["active", "successful", "ended"])
      .order("created_at", { ascending: false }),
    supabase
      .from("campaign_interest_stats")
      .select("campaign_id, reserved_interest_amount, reservers_count"),
  ]);
  if (campaignsRes.error) throw campaignsRes.error;
  if (interestRes.error) throw interestRes.error;

  const interestByCampaign = new Map(
    (interestRes.data ?? []).map((r) => [
      r.campaign_id,
      {
        amount: Number(r.reserved_interest_amount ?? 0),
        count: Number(r.reservers_count ?? 0),
      },
    ]),
  );

  return (campaignsRes.data ?? []).map((c) => {
    const interest = interestByCampaign.get(c.id) ?? { amount: 0, count: 0 };
    const goal = Number(c.funding_goal);
    const gallery = Array.isArray(c.image_urls)
      ? (c.image_urls as string[]).filter((u) => typeof u === "string")
      : [];
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      shortDescription: c.short_description,
      category: c.category,
      fundingGoal: goal,
      deadline: c.deadline,
      createdAt: c.created_at,
      status: c.status,
      imageUrl: gallery[0] ?? c.thumbnail_url ?? null,
      reservedInterest: interest.amount,
      reserversCount: interest.count,
      interestPercent:
        goal > 0 ? Math.max(0, Math.round((interest.amount / goal) * 100)) : 0,
    };
  });
}
