import { createPublicClient } from "@/utils/supabase/public";
import { getPublicProfilesById } from "@/services/profile-lookup-service";

/**
 * Server-side reads for the public campaign page (anon RLS, cookie-less).
 * Campaigns are addressed by slug and rendered against current lifecycle RLS.
 *
 * Guarded against a missing Supabase env: when the public env vars are absent
 * (e.g. a build environment where they aren't wired up), the reads
 * short-circuit instead of throwing; the route renders once the env is set.
 */

const hasSupabaseEnv = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

const CAMPAIGN_SELECT = `
  id, owner_id, slug, name, short_description, full_description, category, funding_goal,
  deadline, status, thumbnail_url, video_url, image_urls, tags, mission, vision, problem, solution, risks,
  reward_tiers ( id, name, amount_uzs, description, estimated_delivery, quantity_limit, slots_taken, sort_order, is_popular ),
  team_members ( id, name, role, description, image_url, sort_order ),
  campaign_updates ( id, title, body, created_at )
`;

export async function getPublicCampaign(slug: string) {
  if (!hasSupabaseEnv()) return null;
  const supabase = createPublicClient();

  const { data: campaign, error } = await supabase
    .from("campaigns")
    .select(CAMPAIGN_SELECT)
    .eq("slug", slug)
    // The public, shareable page never renders pre-live states (draft /
    // submitted under the review gate) or taken-down campaigns. The founder
    // preview route uses the supporter resolver, not this one.
    .in("status", ["active", "successful", "ended"])
    .maybeSingle();
  // THE 2026-08-08 incident line: this exact query once discarded a 42501
  // via `const { data } = …`, so every campaign page soft-404ed while the
  // database was merely denying the read. A failed read must throw — "not
  // found" is reserved for a query that succeeded and matched nothing.
  if (error) throw error;
  if (!campaign) return null;

  // No-payment launch: numbers come from campaign_interest_stats
  // (reservations) — fundsRaised/backersCount/progress carry reserved
  // interest, not money.
  const [statsRes, publicProfiles] = await Promise.all([
    supabase
      .from("campaign_interest_stats")
      .select("reserved_interest_amount, reservers_count")
      .eq("campaign_id", campaign.id)
      .maybeSingle(),
    getPublicProfilesById(supabase, [campaign.owner_id]),
  ]);
  // Same rule for the aggregate: a failed stats read must not render as
  // "0 soʻm reserved" — that is a misleading number, not missing data.
  if (statsRes.error) throw statsRes.error;
  const stats = statsRes.data;
  const founder = publicProfiles.get(campaign.owner_id);

  const tiers = [...(campaign.reward_tiers ?? [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );
  const limitedSlotsLeft = tiers.reduce(
    (sum, t) =>
      t.quantity_limit != null
        ? sum + Math.max(0, t.quantity_limit - t.slots_taken)
        : sum,
    0,
  );

  return {
    ...campaign,
    tiers,
    team: [...(campaign.team_members ?? [])].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    ),
    updates: [...(campaign.campaign_updates ?? [])].sort(
      (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
    ),
    founderName: founder?.name ?? "—",
    founderVerified: founder?.identityVerified ?? false,
    fundsRaised: Number(stats?.reserved_interest_amount ?? 0),
    backersCount: Number(stats?.reservers_count ?? 0),
    progress:
      Number(campaign.funding_goal) > 0
        ? Math.round(
            (Number(stats?.reserved_interest_amount ?? 0) /
              Number(campaign.funding_goal)) *
              100,
          )
        : 0,
    minimumContribution: tiers.length
      ? Math.min(...tiers.map((t) => Number(t.amount_uzs)))
      : 0,
    rewardSlotsLeft: tiers.some((t) => t.quantity_limit != null)
      ? limitedSlotsLeft
      : null,
  };
}

export type PublicCampaign = NonNullable<
  Awaited<ReturnType<typeof getPublicCampaign>>
>;
