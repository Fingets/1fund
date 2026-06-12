/**
 * Founder's own campaigns — read from Supabase, scoped to the logged-in owner
 * (RLS: campaigns are publicly readable, so we filter by owner_id explicitly).
 * Funding/backers come from the campaign_stats view (never stored on the row).
 *
 * The list `id` is bridged back to the mock id by slug, so the existing detail
 * and edit pages (/founder/projects/[id]) keep resolving their rich mock
 * content. useProjectData therefore stays mock-backed and is decoupled from the
 * Supabase list below.
 */

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import founderProjectsData from "@/mock/founderProjects.json";
import projectsMock from "@/mock/projects.json";
import type { Project } from "../_types/project.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// slug -> mock id, so list cards link to the existing (mock-backed) detail pages
const MOCK_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  (projectsMock as { id: string; name: string }[]).map((p) => [
    slugify(p.name),
    p.id,
  ]),
);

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
};

/**
 * Hook to get the logged-in founder's campaigns from Supabase.
 */
export function useProjectsData(): { projects: Project[]; loading: boolean } {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      const { data: campaignData } = await supabase
        .from("campaigns")
        .select(
          "id, slug, name, short_description, category, funding_goal, deadline, thumbnail_url, tags",
        )
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });
      const rows = (campaignData ?? []) as unknown as CampaignRow[];

      const ids = rows.map((c) => c.id);
      const { data: statsData } = ids.length
        ? await supabase
            .from("campaign_stats")
            .select("campaign_id, funds_raised, backers_count")
            .in("campaign_id", ids)
        : { data: [] as { campaign_id: string }[] };

      const statsById = new Map(
        (statsData ?? []).map((s) => [
          (s as { campaign_id: string }).campaign_id,
          s as { funds_raised: number; backers_count: number },
        ]),
      );

      const mapped: Project[] = rows.map((c) => {
        const stats = statsById.get(c.id);
        return {
          id: MOCK_ID_BY_SLUG[c.slug] ?? c.slug,
          name: c.name,
          description: c.short_description,
          fundingType: "reward",
          fundingGoal: Number(c.funding_goal),
          fundsRaised: Number(stats?.funds_raised ?? 0),
          images: c.thumbnail_url ? [c.thumbnail_url] : [],
          category: c.category ?? undefined,
          tags: Array.isArray(c.tags) ? (c.tags as string[]) : [],
          campaignEndDate: c.deadline,
          backersCount: Number(stats?.backers_count ?? 0),
        };
      });

      if (active) {
        setProjects(mapped);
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
 * Hook to get a single project by ID for the detail/edit pages.
 *
 * Stays mock-backed: the founder detail page renders rich content (team,
 * milestones, updates, reward tiers) that is not modelled end-to-end yet, so it
 * continues to read founderProjects.json, resolved by the same mock id the list
 * cards link with.
 */
export function useProjectData(projectId: string): Project | undefined {
  return useMemo(
    () =>
      (founderProjectsData as Project[]).find((p) => p.id === projectId),
    [projectId],
  );
}
