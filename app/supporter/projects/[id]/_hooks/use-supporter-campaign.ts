/**
 * Supporter campaign detail — hybrid resolver.
 *
 * Resolves the campaign from Supabase by slug (or legacy mock id) so ANY
 * campaign — including one just created through the wizard — is viewable and
 * backable on the detail page.
 *
 * Seeded campaigns (their slug maps to a mock id) keep the rich hardcoded mock
 * content: extended narratives plus the illustrative growth / market-position /
 * roadmap sections that are not modelled in the schema. Campaigns without that
 * mock content render their REAL DB data instead — team_members,
 * campaign_milestones, problem/solution, video — and the synthetic-only
 * sections are hidden. Core fields and funding always come from Supabase.
 */

import { useEffect, useState } from "react";
import projectsData from "@/mock/projects.json";
import { createClient } from "@/utils/supabase/client";
import {
  getExtendedDescription,
  getProjectTags,
  getProjectDetails,
} from "./use-project-details";
import { getProjectGrowthData } from "./use-project-growth-data";
import type { Project, ProjectDetails } from "../../_types/project.types";
import type {
  TeamMember as GrowthTeamMember,
  Milestone as GrowthMilestone,
  Market,
  Plan,
} from "../_types/project-growth.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MOCK_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  (projectsData as { id: string; name: string }[]).map((p) => [
    slugify(p.name),
    p.id,
  ]),
);
const SLUG_BY_MOCK_ID: Record<string, string> = Object.fromEntries(
  (projectsData as { id: string; name: string }[]).map((p) => [
    p.id,
    slugify(p.name),
  ]),
);

export interface SupporterCampaignContent {
  extendedDescription: string;
  tags: string[];
  details: ProjectDetails;
  team: GrowthTeamMember[];
  milestones: GrowthMilestone[];
  market: Market | null;
  plans: Plan[];
  videoURL?: string;
}

export interface SupporterCampaign extends SupporterCampaignContent {
  project: Project | null;
  loading: boolean;
}

const EMPTY_CONTENT: SupporterCampaignContent = {
  extendedDescription: "",
  tags: [],
  details: {
    problem: "",
    solution: "",
    market: "",
    traction: "",
    team: "",
    milestones: [],
  },
  team: [],
  milestones: [],
  market: null,
  plans: [],
  videoURL: undefined,
};

type CampaignRow = {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  full_description: string | null;
  category: string | null;
  funding_goal: number;
  deadline: string;
  thumbnail_url: string | null;
  video_url: string | null;
  tags: unknown;
  problem: string | null;
  solution: string | null;
  market: string | null;
  traction: string | null;
  owner: { name: string } | null;
  reward_tiers: {
    amount_uzs: number;
    quantity_limit: number | null;
    slots_taken: number;
  }[];
};

type StatsRow = {
  funds_raised: number;
  backers_count: number;
  progress: number;
};

function toProject(c: CampaignRow, stats: StatsRow | undefined, id: string): Project {
  const tiers = c.reward_tiers ?? [];
  const limited = tiers.filter((t) => t.quantity_limit != null);
  return {
    id,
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
          (s, t) => s + Math.max(0, (t.quantity_limit ?? 0) - t.slots_taken),
          0,
        )
      : undefined,
    campaignEndDate: c.deadline,
  };
}

const milestoneStatus = (completion: number): GrowthMilestone["status"] =>
  completion >= 100 ? "completed" : completion > 0 ? "in-progress" : "pending";

export function useSupporterCampaign(slugOrId: string): SupporterCampaign {
  const [state, setState] = useState<SupporterCampaign>({
    project: null,
    loading: true,
    ...EMPTY_CONTENT,
  });

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    (async () => {
      const slug = SLUG_BY_MOCK_ID[slugOrId] ?? slugOrId;
      const mockId = MOCK_ID_BY_SLUG[slug];
      const seeded = mockId != null;

      const { data: campaign } = await supabase
        .from("campaigns")
        .select(
          "id, slug, name, short_description, full_description, category, funding_goal, deadline, thumbnail_url, video_url, tags, problem, solution, market, traction, owner:profiles!campaigns_owner_id_fkey(name), reward_tiers(amount_uzs, quantity_limit, slots_taken)",
        )
        .eq("slug", slug)
        .maybeSingle();
      if (cancelled) return;
      if (!campaign) {
        setState({ project: null, loading: false, ...EMPTY_CONTENT });
        return;
      }
      const c = campaign as unknown as CampaignRow;

      const { data: stats } = await supabase
        .from("campaign_stats")
        .select("funds_raised, backers_count, progress")
        .eq("campaign_id", c.id)
        .maybeSingle();
      if (cancelled) return;

      const project = toProject(
        c,
        (stats as StatsRow | null) ?? undefined,
        seeded ? mockId : slug,
      );

      let content: SupporterCampaignContent;
      if (seeded) {
        // Rich hardcoded mock content, keyed by mock id.
        const mockProject: Project = { ...project, id: mockId };
        const growth = getProjectGrowthData(mockId);
        content = {
          extendedDescription: getExtendedDescription(mockProject),
          tags: getProjectTags(mockProject),
          details: getProjectDetails(mockProject),
          team: growth.team,
          milestones: growth.milestones,
          market: growth.market,
          plans: growth.plans,
          videoURL: growth.videoURL,
        };
      } else {
        // Real DB content for campaigns not in the mock (e.g. just created).
        const [{ data: teamRows }, { data: msRows }] = await Promise.all([
          supabase
            .from("team_members")
            .select(
              "name, role, description, image_url, twitter_url, linkedin_url, sort_order",
            )
            .eq("campaign_id", c.id)
            .order("sort_order", { ascending: true, nullsFirst: false }),
          supabase
            .from("campaign_milestones")
            .select("title, completion, deadline, sort_order")
            .eq("campaign_id", c.id)
            .order("sort_order", { ascending: true, nullsFirst: false }),
        ]);
        if (cancelled) return;

        const team: GrowthTeamMember[] = (teamRows ?? []).map((m) => {
          const r = m as {
            name: string;
            role: string;
            description: string | null;
            image_url: string | null;
            twitter_url: string | null;
            linkedin_url: string | null;
          };
          return {
            name: r.name,
            role: r.role,
            joined: "",
            experience: "",
            image: r.image_url ?? undefined,
            description: r.description ?? undefined,
            twitter: r.twitter_url ?? undefined,
            linkedin: r.linkedin_url ?? undefined,
          };
        });
        const milestones: GrowthMilestone[] = (msRows ?? []).map((m) => {
          const r = m as { title: string; completion: number; deadline: string };
          return {
            date: r.deadline,
            title: r.title,
            status: milestoneStatus(Number(r.completion)),
          };
        });

        content = {
          extendedDescription: c.full_description || c.short_description,
          tags: (c.tags as string[] | null) ?? [],
          details: {
            problem: c.problem ?? "",
            solution: c.solution ?? "",
            market: c.market ?? "",
            traction: c.traction ?? "",
            team: "",
            milestones: [],
          },
          team,
          milestones,
          market: null,
          plans: [],
          videoURL: c.video_url ?? undefined,
        };
      }

      if (!cancelled) setState({ project, loading: false, ...content });
    })();
    return () => {
      cancelled = true;
    };
  }, [slugOrId]);

  return state;
}
