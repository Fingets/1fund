/**
 * Campaign data hooks for the supporter browse + detail.
 *
 * E2.1: the BROWSE LIST (`useProjectsData`) now reads real campaigns from
 * Supabase (campaigns + campaign_stats + reward_tiers), addressed by `slug`.
 * The DETAIL (`useProjectData`) still serves the rich hardcoded mock content
 * (extended descriptions, market/traction, growth data — not yet modelled in
 * the schema), but resolves by slug too so the browse cards link through
 * correctly. The detail migrates to Supabase once that content is modelled.
 */

import { useEffect, useMemo, useState } from "react";
import projectsData from "@/mock/projects.json";
import { createClient } from "@/utils/supabase/client";
import type { Project } from "../_types/project.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type CampaignRow = {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  category: string | null;
  funding_goal: number;
  deadline: string;
  thumbnail_url: string | null;
  tags: unknown;
  owner: { name: string } | null;
  reward_tiers: {
    amount_uzs: number;
    quantity_limit: number | null;
    slots_taken: number;
  }[];
};
type StatsRow = {
  campaign_id: string;
  funds_raised: number;
  backers_count: number;
  progress: number;
};

function toProject(c: CampaignRow, stats?: StatsRow): Project {
  const tiers = c.reward_tiers ?? [];
  const limited = tiers.filter((t) => t.quantity_limit != null);
  return {
    id: c.slug,
    name: c.name,
    shortDescription: c.short_description,
    fundingGoal: Number(c.funding_goal),
    fundsRaised: Number(stats?.funds_raised ?? 0),
    progress: Number(stats?.progress ?? 0),
    thumbnailURL: c.thumbnail_url ?? "",
    fundingType: "reward",
    tags: (c.tags as string[] | null) ?? [],
    category: c.category ?? undefined,
    founder: c.owner?.name ?? "—",
    backersCount: Number(stats?.backers_count ?? 0),
    minimumContribution: tiers.length
      ? Math.min(...tiers.map((t) => Number(t.amount_uzs)))
      : undefined,
    rewardsAvailable: tiers.length,
    rewardSlotsLeft: limited.length
      ? limited.reduce(
          (sum, t) => sum + Math.max(0, (t.quantity_limit ?? 0) - t.slots_taken),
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
            "id, slug, name, short_description, category, funding_goal, deadline, thumbnail_url, tags, owner:profiles!campaigns_owner_id_fkey(name), reward_tiers(amount_uzs, quantity_limit, slots_taken)",
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("campaign_stats")
          .select("campaign_id, funds_raised, backers_count, progress"),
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

/**
 * Single campaign for the detail page — still the rich mock content, resolved
 * by slug (the browse cards link by slug) or by legacy mock id.
 */
export function useProjectData(slugOrId: string): Project | undefined {
  return useMemo(() => {
    const all = projectsData as Project[];
    return all.find((p) => p.id === slugOrId || slugify(p.name) === slugOrId);
  }, [slugOrId]);
}
