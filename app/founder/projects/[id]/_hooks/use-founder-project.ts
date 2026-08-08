/**
 * Founder's own campaign detail — read from Supabase by slug, scoped to the
 * logged-in owner. Returns the same `Project` shape the detail page and its
 * components already consume, so it is a drop-in swap for the old mock
 * `useProjectData`.
 *
 * (S2.1) Replaces the founderProjects.json read: a campaign created through the
 * wizard now opens its real detail page instead of the not-found state, and the
 * route token is the campaign slug (not a mock id).
 */

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { Project } from "../../_types/project.types";

const CAMPAIGN_SELECT = `
  id, slug, name, short_description, full_description, category, funding_goal,
  deadline, status, thumbnail_url, image_urls, video_url, tags,
  mission, vision, problem, solution,
  reward_tiers ( id, name, amount_uzs, description, estimated_delivery, quantity_limit, slots_taken, sort_order ),
  team_members ( id, name, role, description, image_url, twitter_url, linkedin_url, sort_order ),
  campaign_milestones ( id, title, description, completion, deadline, sort_order )
`;

type TierRow = {
  id: string;
  name: string;
  amount_uzs: number;
  description: string;
  estimated_delivery: string;
  quantity_limit: number | null;
  slots_taken: number;
  sort_order: number | null;
};
type TeamRow = {
  id: string;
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
  slug: string;
  name: string;
  short_description: string;
  full_description: string | null;
  category: string | null;
  funding_goal: number;
  deadline: string;
  status: string;
  thumbnail_url: string | null;
  image_urls: unknown;
  video_url: string | null;
  tags: unknown;
  mission: string | null;
  vision: string | null;
  problem: string | null;
  solution: string | null;
  reward_tiers: TierRow[] | null;
  team_members: TeamRow[] | null;
  campaign_milestones: MilestoneRow[] | null;
};

const bySort = <T extends { sort_order: number | null }>(a: T, b: T) =>
  (a.sort_order ?? 0) - (b.sort_order ?? 0);

/**
 * Hook to get a single campaign owned by the logged-in founder, by slug.
 * `project` is null while loading and when the slug doesn't resolve to one of
 * the founder's own campaigns (drives the page's not-found state).
 */
export function useFounderProject(slug: string): {
  project: Project | null;
  loading: boolean;
  refetch: () => void;
} {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const refetch = useCallback(() => setVersion((v) => v + 1), []);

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
        .select(CAMPAIGN_SELECT)
        .eq("owner_id", user.id)
        .eq("slug", slug)
        .maybeSingle();
      const c = campaignData as unknown as CampaignRow | null;
      if (!c) {
        if (active) {
          setProject(null);
          setLoading(false);
        }
        return;
      }

      // No-payment launch: campaign_interest_stats (reservations) is the
      // numbers source — fundsRaised/backersCount carry reserved interest.
      const { data: statsData } = await supabase
        .from("campaign_interest_stats")
        .select("reserved_interest_amount, reservers_count")
        .eq("campaign_id", c.id)
        .maybeSingle();
      const stats = statsData as {
        reserved_interest_amount: number | null;
        reservers_count: number | null;
      } | null;

      // The most recent moderation decision, only meaningful (and only
      // fetched) for the pre-live states it applies to — an active/
      // successful/ended campaign has nothing to explain here.
      let moderationFeedback: Project["moderationFeedback"];
      if (c.status === "draft" || c.status === "cancelled") {
        const { data: feedbackRow } = await supabase
          .from("notifications")
          .select("message, created_at")
          .eq("project_id", c.id)
          .eq("type", "campaign_status")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        const f = feedbackRow as {
          message: string;
          created_at: string;
        } | null;
        if (f) {
          moderationFeedback = { message: f.message, createdAt: f.created_at };
        }
      }

      // The campaign's Telegram channel, provisioned by an admin at approval.
      // RLS scopes the row to the owner/admin/reserving supporter, so an
      // absent row simply means "no channel yet" for this owner.
      const { data: telegramRow } = await supabase
        .from("campaign_telegram_channels")
        .select("invite_link")
        .eq("campaign_id", c.id)
        .maybeSingle();

      const tiers = [...(c.reward_tiers ?? [])].sort(bySort);
      const rewardTiers = tiers.map((t) => ({
        id: t.id,
        name: t.name,
        amountUZS: Number(t.amount_uzs),
        description: t.description,
        estimatedDelivery: t.estimated_delivery,
        quantityLimit: t.quantity_limit ?? undefined,
        slotsLeft:
          t.quantity_limit != null
            ? Math.max(0, t.quantity_limit - t.slots_taken)
            : undefined,
      }));

      const mapped: Project = {
        id: c.slug,
        name: c.name,
        description: c.short_description,
        fundingType: "reward",
        fundingGoal: Number(c.funding_goal),
        fundsRaised: Number(stats?.reserved_interest_amount ?? 0),
        images: c.thumbnail_url
          ? [c.thumbnail_url]
          : Array.isArray(c.image_urls)
            ? (c.image_urls as string[])
            : [],
        category: c.category ?? undefined,
        tags: Array.isArray(c.tags) ? (c.tags as string[]) : [],
        fullDescription: c.full_description ?? undefined,
        problem: c.problem ?? undefined,
        solution: c.solution ?? undefined,
        mission: c.mission ?? undefined,
        vision: c.vision ?? undefined,
        campaignEndDate: c.deadline,
        backersCount: Number(stats?.reservers_count ?? 0),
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
            deadline: m.deadline ?? "",
            completion: m.completion ?? 0,
          })),
        rewardTiers,
        minimumContribution: rewardTiers.length
          ? Math.min(...rewardTiers.map((t) => t.amountUZS))
          : undefined,
        rewardsAvailable: rewardTiers.length,
        rewardTiersClaimed: tiers.filter((t) => t.slots_taken > 0).length,
        storedStatus: c.status,
        moderationFeedback,
        telegramLink: telegramRow?.invite_link ?? undefined,
      };

      if (active) {
        setProject(mapped);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, version]);

  return { project, loading, refetch };
}
