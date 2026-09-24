/**
 * Founder's own campaigns — read from Neon, scoped to the logged-in owner
 * (RLS: campaigns are publicly readable, so we filter by owner_id explicitly).
 * Funding/backers come from the campaign_stats view (never stored on
 * the row) — under the no-payment launch fundsRaised/backersCount carry
 * reserved interest (reservations), not money.
 *
 * The list `id` is the campaign slug — the canonical route token everywhere
 * (cards link to /founder/projects/<slug>, the detail page reads the real
 * campaign by slug). The old mock-id bridge + mock-backed useProjectData were
 * removed in S2.1.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/backend/client";
import { campaignImages } from "@/utils/campaign-images";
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
  image_urls: unknown;
  video_url: string | null;
  tags: unknown;
  status: string;
};

/**
 * Hook to get the logged-in founder's campaigns from Neon.
 */
export function useProjectsData(): { projects: Project[]; loading: boolean } {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const backend = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await backend.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      const { data: campaignData } = await backend
        .from("campaigns")
        .select(
          "id, slug, name, short_description, category, funding_goal, deadline, thumbnail_url, image_urls, video_url, tags, status",
        )
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });
      const rows = (campaignData ?? []) as unknown as CampaignRow[];

      const ids = rows.map((c) => c.id);
      const { data: statsData } = ids.length
        ? await backend
            .from("campaign_stats")
            .select("campaign_id, funds_raised, backers_count")
            .in("campaign_id", ids)
        : { data: [] as { campaign_id: string }[] };

      const statsById = new Map(
        (statsData ?? []).map((s) => [
          (s as { campaign_id: string | null }).campaign_id,
          s as {
            funds_raised: number | null;
            backers_count: number | null;
          },
        ]),
      );

      const mapped: Project[] = rows.map((c) => {
        const stats = statsById.get(c.id);
        return {
          id: c.slug,
          name: c.name,
          description: c.short_description,
          fundingType: "reward",
          fundingGoal: Number(c.funding_goal),
          fundsRaised: Number(stats?.funds_raised ?? 0),
          images: campaignImages(c.image_urls, c.thumbnail_url),
          videoURL: c.video_url ?? undefined,
          category: c.category ?? undefined,
          tags: Array.isArray(c.tags) ? (c.tags as string[]) : [],
          campaignEndDate: c.deadline,
          backersCount: Number(stats?.backers_count ?? 0),
          storedStatus: c.status,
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
