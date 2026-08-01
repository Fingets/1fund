/**
 * Supporter campaign detail — Supabase resolver.
 *
 * Resolves the campaign from Supabase by slug so ANY campaign — including one
 * just created through the wizard — is viewable and backable on the detail page.
 * All content comes from the database: narrative, reward tiers, team, milestones,
 * updates, risks, and the creator's MyID verification flag. (The previous
 * mock-hybrid branch for seeded demo campaigns has been removed — reward content
 * for demo campaigns now lives in the seeded DB rows.)
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  getPublicProfilesById,
  type PublicProfileSummary,
} from "@/services/profile-lookup-service";
import type { Project, ProjectDetails } from "../../_types/project.types";
import type {
  TeamMember as GrowthTeamMember,
  Milestone as GrowthMilestone,
} from "../_types/project-growth.types";
import type {
  RewardTier,
  CampaignUpdate,
} from "@/app/founder/projects/_types/project.types";

export interface SupporterCampaignContent {
  extendedDescription: string;
  tags: string[];
  details: ProjectDetails;
  team: GrowthTeamMember[];
  milestones: GrowthMilestone[];
  videoURL?: string;
  /** Creator progress updates («Обновления»), newest first */
  updates: CampaignUpdate[];
  /** Honest risks/challenges note («Риски и сложности»); null = hidden */
  risks: string | null;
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
  videoURL: undefined,
  updates: [],
  risks: null,
};

type TierRow = {
  id: string;
  name: string;
  amount_uzs: number;
  description: string;
  estimated_delivery: string;
  quantity_limit: number | null;
  slots_taken: number;
  sort_order: number | null;
  is_popular: boolean;
};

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
  title: string;
  completion: number;
  deadline: string;
  sort_order: number | null;
};

type UpdateRow = {
  id: string;
  title: string;
  body: string;
  created_at: string;
};

type CampaignRow = {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  short_description: string;
  full_description: string | null;
  category: string | null;
  funding_goal: number;
  deadline: string;
  thumbnail_url: string | null;
  video_url: string | null;
  image_urls: unknown;
  tags: unknown;
  problem: string | null;
  solution: string | null;
  traction: string | null;
  risks: string | null;
  reward_tiers: TierRow[];
  team_members: TeamRow[];
  campaign_milestones: MilestoneRow[];
  campaign_updates: UpdateRow[];
};

// No-payment launch: campaign_interest_stats (reservations) is the numbers
// source — fundsRaised/backersCount/progress carry reserved interest, not money.
type StatsRow = {
  reserved_interest_amount: number | null;
  reservers_count: number | null;
};

const CAMPAIGN_SELECT = `
  id, owner_id, slug, name, short_description, full_description, category, funding_goal,
  deadline, thumbnail_url, video_url, image_urls, tags, problem, solution, traction, risks,
  reward_tiers ( id, name, amount_uzs, description, estimated_delivery, quantity_limit, slots_taken, sort_order, is_popular ),
  team_members ( name, role, description, image_url, twitter_url, linkedin_url, sort_order ),
  campaign_milestones ( title, completion, deadline, sort_order ),
  campaign_updates ( id, title, body, created_at )
`;

const bySortOrder = (
  a: { sort_order: number | null },
  b: { sort_order: number | null },
) => (a.sort_order ?? 0) - (b.sort_order ?? 0);

const mapTier = (r: TierRow): RewardTier => ({
  id: r.id,
  name: r.name,
  amountUZS: Number(r.amount_uzs),
  description: r.description,
  estimatedDelivery: r.estimated_delivery,
  quantityLimit: r.quantity_limit ?? undefined,
  slotsLeft:
    r.quantity_limit != null
      ? Math.max(0, r.quantity_limit - r.slots_taken)
      : undefined,
  isPopular: r.is_popular,
});

function toProject(
  c: CampaignRow,
  founder: PublicProfileSummary | undefined,
  stats: StatsRow | undefined,
): Project {
  const tiers = [...(c.reward_tiers ?? [])]
    .sort(bySortOrder)
    .sort((a, b) => Number(a.amount_uzs) - Number(b.amount_uzs))
    .map(mapTier);
  const limited = tiers.filter((t) => t.quantityLimit != null);
  const reserved = Number(stats?.reserved_interest_amount ?? 0);
  const goal = Number(c.funding_goal);
  return {
    id: c.slug,
    campaignId: c.id,
    name: c.name,
    shortDescription: c.short_description,
    fundingGoal: goal,
    fundsRaised: reserved,
    progress: goal > 0 ? Math.round((reserved / goal) * 100) : 0,
    thumbnailURL: c.thumbnail_url ?? "",
    imageURLs: (c.image_urls as string[] | null) ?? [],
    videoURL: c.video_url ?? undefined,
    fundingType: "reward",
    tags: (c.tags as string[] | null) ?? [],
    category: c.category ?? undefined,
    founder: founder?.name ?? "—",
    creatorVerified: founder?.identityVerified ?? false,
    rewardTiers: tiers,
    backersCount: Number(stats?.reservers_count ?? 0),
    minimumContribution: tiers.length
      ? Math.min(...tiers.map((t) => t.amountUZS))
      : undefined,
    rewardsAvailable: tiers.length,
    rewardSlotsLeft: limited.length
      ? limited.reduce((s, t) => s + (t.slotsLeft ?? 0), 0)
      : undefined,
    campaignEndDate: c.deadline,
  };
}

const milestoneStatus = (completion: number): GrowthMilestone["status"] =>
  completion >= 100 ? "completed" : completion > 0 ? "in-progress" : "pending";

function toContent(c: CampaignRow): SupporterCampaignContent {
  const team: GrowthTeamMember[] = [...(c.team_members ?? [])]
    .sort(bySortOrder)
    .map((r) => ({
      name: r.name,
      role: r.role,
      joined: "",
      experience: "",
      image: r.image_url ?? undefined,
      description: r.description ?? undefined,
      twitter: r.twitter_url ?? undefined,
      linkedin: r.linkedin_url ?? undefined,
    }));

  const milestones: GrowthMilestone[] = [...(c.campaign_milestones ?? [])]
    .sort(bySortOrder)
    .map((r) => ({
      date: r.deadline,
      title: r.title,
      status: milestoneStatus(Number(r.completion)),
    }));

  const updates: CampaignUpdate[] = [...(c.campaign_updates ?? [])]
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
    .map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      createdAt: r.created_at,
    }));

  return {
    extendedDescription: c.full_description || c.short_description,
    tags: (c.tags as string[] | null) ?? [],
    details: {
      problem: c.problem ?? "",
      solution: c.solution ?? "",
      // equity "market opportunity" narrative is intentionally suppressed
      market: "",
      traction: c.traction ?? "",
      team: "",
      milestones: [],
    },
    team,
    milestones,
    videoURL: c.video_url ?? undefined,
    updates,
    risks: c.risks ?? null,
  };
}

export function useSupporterCampaign(slug: string): SupporterCampaign {
  const [state, setState] = useState<SupporterCampaign>({
    project: null,
    loading: true,
    ...EMPTY_CONTENT,
  });
  const [failure, setFailure] = useState<Error | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    setFailure(null);
    void (async () => {
      try {
        const { data: campaign, error: campaignError } = await supabase
          .from("campaigns")
          .select(CAMPAIGN_SELECT)
          .eq("slug", slug)
          .maybeSingle();
        if (campaignError) throw campaignError;
        if (cancelled) return;
        if (!campaign) {
          setState({ project: null, loading: false, ...EMPTY_CONTENT });
          return;
        }
        const c = campaign as unknown as CampaignRow;

        const [statsResult, publicProfiles] = await Promise.all([
          supabase
            .from("campaign_interest_stats")
            .select("reserved_interest_amount, reservers_count")
            .eq("campaign_id", c.id)
            .maybeSingle(),
          getPublicProfilesById(supabase, [c.owner_id]),
        ]);
        if (statsResult.error) throw statsResult.error;
        if (cancelled) return;

        const project = toProject(
          c,
          publicProfiles.get(c.owner_id),
          (statsResult.data as StatsRow | null) ?? undefined,
        );
        const content = toContent(c);

        if (!cancelled) setState({ project, loading: false, ...content });
      } catch (error) {
        if (!cancelled) {
          setState({ project: null, loading: false, ...EMPTY_CONTENT });
          setFailure(
            error instanceof Error
              ? error
              : new Error("Failed to load campaign", { cause: error }),
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (failure) throw failure;
  return state;
}
