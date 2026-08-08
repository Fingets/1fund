/**
 * Loads a founder's own campaign by slug into the shape the edit form seeds
 * from. Selects every editable column directly (including `risks` and
 * `video_url`, which the shared `Project` type/hook don't carry) plus the team
 * and milestone rows — so the edit page stays self-contained and the shared
 * detail types are untouched. `initial` is null while loading and when the slug
 * doesn't resolve to one of the logged-in founder's campaigns (drives the
 * page's not-found state).
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { TeamMember, Milestone } from "../../../_types/project.types";

export interface EditProjectInitial {
  /** campaigns.id — the update_campaign_v1 target, not derived from slug. */
  id: string;
  /**
   * campaigns.updated_at exactly as returned by the API (no Date round-trip,
   * which would lose precision) — echoed back as update_campaign_v1's
   * optimistic-concurrency token.
   */
  updatedAt: string;
  /** Raw campaigns.status — drives the economic-term edit lock (ADR-006). */
  status: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  risks: string;
  tags: string[];
  videoURL: string;
  images: string[];
  category: string;
  /** Stringified for the number input. */
  fundingGoal: string;
  /** yyyy-mm-dd for the date input. */
  campaignDeadline: string;
  team: TeamMember[];
  milestones: Milestone[];
}

const EDIT_SELECT = `
  id, name, short_description, full_description, category, funding_goal,
  deadline, video_url, image_urls, tags, risks, updated_at, status,
  team_members ( name, role, description, image_url, twitter_url, linkedin_url, sort_order ),
  campaign_milestones ( id, title, description, completion, deadline, sort_order )
`;

type TeamRow = {
  name: string;
  role: string;
  description: string | null;
  image_url: string | null;
  twitter_url: string | null;
  linkedin_url: string | null;
  sort_order: number | null;
};
type MilestoneRow = {
  id: string;
  title: string;
  description: string | null;
  completion: number | null;
  deadline: string | null;
  sort_order: number | null;
};
type CampaignRow = {
  id: string;
  name: string;
  short_description: string;
  full_description: string | null;
  category: string | null;
  funding_goal: number;
  deadline: string;
  video_url: string | null;
  image_urls: unknown;
  tags: unknown;
  risks: string | null;
  updated_at: string;
  status: string;
  team_members: TeamRow[] | null;
  campaign_milestones: MilestoneRow[] | null;
};

const bySort = <T extends { sort_order: number | null }>(a: T, b: T) =>
  (a.sort_order ?? 0) - (b.sort_order ?? 0);

export function useEditProjectData(slug: string): {
  initial: EditProjectInitial | null;
  loading: boolean;
  error: boolean;
} {
  const [initial, setInitial] = useState<EditProjectInitial | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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

      const { data, error: err } = await supabase
        .from("campaigns")
        .select(EDIT_SELECT)
        .eq("owner_id", user.id)
        .eq("slug", slug)
        .maybeSingle();
      // A failed read must not render as "campaign not found" — the editor
      // would look deleted during an outage or RLS regression.
      if (err) {
        if (active) {
          setError(true);
          setLoading(false);
        }
        return;
      }
      const c = data as unknown as CampaignRow | null;
      if (!c) {
        if (active) {
          setInitial(null);
          setLoading(false);
        }
        return;
      }

      const seed: EditProjectInitial = {
        id: c.id,
        updatedAt: c.updated_at,
        status: c.status,
        name: c.name,
        shortDescription: c.short_description,
        fullDescription: c.full_description ?? "",
        risks: c.risks ?? "",
        tags: Array.isArray(c.tags) ? (c.tags as string[]) : [],
        videoURL: c.video_url ?? "",
        images: Array.isArray(c.image_urls) ? (c.image_urls as string[]) : [],
        category: c.category ?? "",
        fundingGoal: String(Number(c.funding_goal)),
        campaignDeadline: c.deadline ? c.deadline.slice(0, 10) : "",
        team: [...(c.team_members ?? [])].sort(bySort).map((m) => ({
          name: m.name,
          role: m.role,
          description: m.description ?? "",
          image: m.image_url ?? undefined,
          twitter: m.twitter_url ?? undefined,
          linkedin: m.linkedin_url ?? undefined,
        })),
        milestones: [...(c.campaign_milestones ?? [])]
          .sort(bySort)
          .map((m) => ({
            id: m.id,
            title: m.title,
            description: m.description ?? "",
            deadline: m.deadline ? m.deadline.slice(0, 10) : "",
            completion: m.completion ?? 0,
          })),
      };

      if (active) {
        setInitial(seed);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  return { initial, loading, error };
}
