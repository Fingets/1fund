/**
 * Campaign data hook for the supporter browse grid.
 *
 * `useProjectsData` reads real campaigns from Supabase (campaigns +
 * campaign_interest_stats + reward_tiers), addressed by `slug`. The detail page resolves
 * its campaign via `useSupporterCampaign` (the hybrid Supabase resolver), so
 * this file no longer owns the detail lookup.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { Project } from "../_types/project.types";

type CampaignRow = {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  category: string | null;
  funding_goal: number;
  deadline: string;
  thumbnail_url: string | null;
  video_url: string | null;
  tags: unknown;
  owner: { name: string } | null;
  reward_tiers: {
    amount_uzs: number;
    quantity_limit: number | null;
    slots_taken: number;
  }[];
};
// No-payment launch: campaign_interest_stats (reservations) is the numbers
// source — fundsRaised/backersCount/progress carry reserved interest, not money.
type StatsRow = {
  campaign_id: string | null;
  reserved_interest_amount: number | null;
  reservers_count: number | null;
};

function toProject(c: CampaignRow, stats?: StatsRow): Project {
  const tiers = c.reward_tiers ?? [];
  const limited = tiers.filter((t) => t.quantity_limit != null);
  const reserved = Number(stats?.reserved_interest_amount ?? 0);
  const goal = Number(c.funding_goal);
  return {
    id: c.slug,
    name: c.name,
    shortDescription: c.short_description,
    fundingGoal: goal,
    fundsRaised: reserved,
    progress: goal > 0 ? Math.round((reserved / goal) * 100) : 0,
    thumbnailURL: c.thumbnail_url ?? "",
    videoURL: c.video_url ?? undefined,
    fundingType: "reward",
    tags: (c.tags as string[] | null) ?? [],
    category: c.category ?? undefined,
    founder: c.owner?.name ?? "—",
    backersCount: Number(stats?.reservers_count ?? 0),
    minimumContribution: tiers.length
      ? Math.min(...tiers.map((t) => Number(t.amount_uzs)))
      : undefined,
    rewardsAvailable: tiers.length,
    rewardSlotsLeft: limited.length
      ? limited.reduce(
          (sum, t) =>
            sum + Math.max(0, (t.quantity_limit ?? 0) - t.slots_taken),
          0,
        )
      : undefined,
    campaignEndDate: c.deadline,
  };
}

/** All campaigns for the browse grid — live from Supabase. */
export function useProjectsData(): { projects: Project[]; loading: boolean } {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const [{ data: campaigns }, { data: stats }] = await Promise.all([
        supabase
          .from("campaigns")
          .select(
            "id, slug, name, short_description, category, funding_goal, deadline, thumbnail_url, video_url, tags, owner:profiles!campaigns_owner_id_fkey(name), reward_tiers(amount_uzs, quantity_limit, slots_taken)",
          )
          // Pre-live lifecycle states (draft / submitted under the review
          // gate / cancelled takedowns) must never appear in browse.
          .in("status", ["active", "successful", "ended"])
          .order("created_at", { ascending: false }),
        supabase
          .from("campaign_interest_stats")
          .select("campaign_id, reserved_interest_amount, reservers_count"),
      ]);

      const statsById = new Map(
        (stats ?? []).map((s) => [s.campaign_id, s as StatsRow]),
      );
      const rows = ((campaigns ?? []) as unknown as CampaignRow[]).map((c) =>
        toProject(c, statsById.get(c.id)),
      );
      if (active) {
        setProjects(rows);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { projects, loading };
}
