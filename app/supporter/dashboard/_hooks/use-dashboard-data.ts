/**
 * Supporter dashboard data — derived from the logged-in user's real pledges.
 *
 * One fetch (pledges + campaign stats + updates, all RLS-scoped to the backer)
 * powers every dashboard surface: the summary totals, the monthly support
 * activity, the supported-campaigns grid, the category chart, and the updates
 * feed. Replaces the mock supporterDashboard.json + supporterPledges.json.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type {
  SupporterDashboardData,
  PledgeItem,
  CampaignUpdateFeedItem,
} from "../_types/dashboard.types";

const NEW_UPDATE_WINDOW_DAYS = 7;

type PledgeRow = {
  id: string;
  amount: number;
  pledged_at: string;
  reward_fulfillment_status: string;
  reward_tier_id: string | null;
  campaign: {
    id: string;
    slug: string;
    name: string;
    category: string | null;
    status: string;
  } | null;
  reward_tier: { name: string } | null;
};

export interface SupporterDashboard extends SupporterDashboardData {
  pledges: PledgeItem[];
  feed: CampaignUpdateFeedItem[];
  projectsWithNewUpdates: Set<string>;
  loading: boolean;
}

const EMPTY: SupporterDashboard = {
  summary: {
    totalPledged: 0,
    campaignsSupported: 0,
    rewardsPending: 0,
    campaignsSaved: 0,
  },
  supportActivity: [],
  supportedCampaigns: [],
  pledges: [],
  feed: [],
  projectsWithNewUpdates: new Set(),
  loading: true,
};

export function useSupporterDashboard(): SupporterDashboard {
  const [state, setState] = useState<SupporterDashboard>(EMPTY);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setState({ ...EMPTY, loading: false });
        return;
      }

      const { data: pledgeData } = await supabase
        .from("pledges")
        .select(
          "id, amount, pledged_at, reward_fulfillment_status, reward_tier_id, campaign:campaigns(id, slug, name, category, status), reward_tier:reward_tiers(name)",
        )
        .eq("backer_id", user.id)
        .order("pledged_at", { ascending: true });
      const rows = (pledgeData ?? []) as unknown as PledgeRow[];

      const campaignIds = [
        ...new Set(rows.map((p) => p.campaign?.id).filter(Boolean) as string[]),
      ];

      const [{ data: statsData }, { data: updatesData }] = await Promise.all([
        campaignIds.length
          ? supabase
              .from("campaign_stats")
              .select("campaign_id, progress")
              .in("campaign_id", campaignIds)
          : Promise.resolve({ data: [] }),
        campaignIds.length
          ? supabase
              .from("campaign_updates")
              .select(
                "id, title, body, created_at, campaign:campaigns(slug, name)",
              )
              .in("campaign_id", campaignIds)
              .order("created_at", { ascending: false })
          : Promise.resolve({ data: [] }),
      ]);

      const progressById = new Map(
        (statsData ?? []).map((s) => [
          (s as { campaign_id: string }).campaign_id,
          Number((s as { progress: number }).progress),
        ]),
      );

      const pledges: PledgeItem[] = rows.map((p) => ({
        id: p.id,
        projectName: p.campaign?.name ?? "—",
        pledgeAmount: Number(p.amount),
        rewardTier: p.reward_tier?.name ?? "—",
        projectStatus: p.campaign?.status ?? "",
        progress: p.campaign ? (progressById.get(p.campaign.id) ?? 0) : 0,
        category: p.campaign?.category ?? "",
        pledgeDate: (p.pledged_at ?? "").slice(0, 10),
      }));

      const summary = {
        totalPledged: rows.reduce((s, p) => s + Number(p.amount), 0),
        campaignsSupported: campaignIds.length,
        rewardsPending: rows.filter(
          (p) =>
            p.reward_tier_id && p.reward_fulfillment_status !== "delivered",
        ).length,
        campaignsSaved: 0,
      };

      // Monthly support activity
      const months = new Map<string, { month: string; count: number; sort: number }>();
      for (const p of rows) {
        const d = new Date(p.pledged_at);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        const entry = months.get(key) ?? {
          month: d.toLocaleDateString("en-US", { month: "short" }),
          count: 0,
          sort: d.getFullYear() * 12 + d.getMonth(),
        };
        entry.count += 1;
        months.set(key, entry);
      }
      const supportActivity = [...months.values()]
        .sort((a, b) => a.sort - b.sort)
        .map(({ month, count }) => ({ month, count }));

      // One supported-campaign entry per distinct campaign
      const seen = new Set<string>();
      const supportedCampaigns = rows.flatMap((p) => {
        if (!p.campaign || seen.has(p.campaign.id)) return [];
        seen.add(p.campaign.id);
        return [
          {
            id: p.campaign.slug,
            projectName: p.campaign.name,
            pledgeAmount: Number(p.amount),
            rewardTier: p.reward_tier?.name ?? "—",
            progress: progressById.get(p.campaign.id) ?? 0,
          },
        ];
      });

      const feed: CampaignUpdateFeedItem[] = (
        (updatesData ?? []) as unknown as {
          id: string;
          title: string;
          body: string;
          created_at: string;
          campaign: { slug: string; name: string } | null;
        }[]
      ).map((u) => ({
        id: u.id,
        projectId: u.campaign?.slug ?? "",
        projectName: u.campaign?.name ?? "",
        title: u.title,
        body: u.body,
        createdAt: u.created_at,
      }));
      const cutoff = now - NEW_UPDATE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
      const projectsWithNewUpdates = new Set(
        feed
          .filter((f) => new Date(f.createdAt).getTime() >= cutoff)
          .map((f) => f.projectId),
      );

      if (active) {
        setState({
          summary,
          supportActivity,
          supportedCampaigns,
          pledges,
          feed,
          projectsWithNewUpdates,
          loading: false,
        });
      }
    })();
    return () => {
      active = false;
    };
  }, [now]);

  return state;
}
