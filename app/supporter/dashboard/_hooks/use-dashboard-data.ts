/**
 * Supporter dashboard data — derived from the logged-in user's reservations
 * (no-payment launch: numbers carry reserved interest, not money).
 *
 * One fetch (active campaign_reservations + campaign_interest_stats + updates,
 * all RLS-scoped to the supporter) powers every dashboard surface: the summary
 * totals, the monthly support activity, the supported-campaigns grid, the
 * category chart, and the updates feed (real campaign_updates rows for the
 * campaigns the supporter has reserved).
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type {
  SupporterDashboardData,
  PledgeItem,
  CampaignUpdateFeedItem,
} from "../_types/dashboard.types";

const NEW_UPDATE_WINDOW_DAYS = 7;

type ReservationRow = {
  id: string;
  intended_amount: number;
  created_at: string;
  reward_tier_id: string | null;
  campaign: {
    id: string;
    slug: string;
    name: string;
    category: string | null;
    status: string;
    funding_goal: number;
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

      // Active reservations only — a cancelled reservation is no longer
      // support, so it drops out of every dashboard number.
      const { data: reservationData } = await supabase
        .from("campaign_reservations")
        .select(
          "id, intended_amount, created_at, reward_tier_id, campaign:campaigns(id, slug, name, category, status, funding_goal), reward_tier:reward_tiers(name)",
        )
        .eq("supporter_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: true });
      const rows = (reservationData ?? []) as unknown as ReservationRow[];

      const campaignIds = [
        ...new Set(rows.map((p) => p.campaign?.id).filter(Boolean) as string[]),
      ];

      const [{ data: statsData }, { data: updatesData }] = await Promise.all([
        campaignIds.length
          ? supabase
              .from("campaign_interest_stats")
              .select("campaign_id, reserved_interest_amount")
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

      // Campaign progress = reserved interest vs goal (no money pre-payments).
      const reservedById = new Map(
        (statsData ?? []).map((s) => [
          (s as { campaign_id: string | null }).campaign_id,
          Number(
            (s as { reserved_interest_amount: number | null })
              .reserved_interest_amount ?? 0,
          ),
        ]),
      );
      const progressFor = (campaign: {
        id: string;
        funding_goal: number;
      }): number => {
        const goal = Number(campaign.funding_goal);
        const reserved = reservedById.get(campaign.id) ?? 0;
        return goal > 0 ? Math.round((reserved / goal) * 100) : 0;
      };

      // pledgeAmount now carries the reservation's intended amount.
      const pledges: PledgeItem[] = rows.map((p) => ({
        id: p.id,
        projectName: p.campaign?.name ?? "—",
        pledgeAmount: Number(p.intended_amount),
        rewardTier: p.reward_tier?.name ?? "—",
        projectStatus: p.campaign?.status ?? "",
        progress: p.campaign ? progressFor(p.campaign) : 0,
        category: p.campaign?.category ?? "",
        pledgeDate: (p.created_at ?? "").slice(0, 10),
      }));

      const summary = {
        // Total ACTIVE reserved interest — nothing has been paid.
        totalPledged: rows.reduce((s, p) => s + Number(p.intended_amount), 0),
        campaignsSupported: campaignIds.length,
        // Rewards attach once payments launch — until then every reserved
        // tier counts as pending.
        rewardsPending: rows.filter((p) => p.reward_tier_id).length,
        campaignsSaved: 0,
      };

      // Monthly support activity — bucketed by reservation created_at.
      const months = new Map<
        string,
        { month: string; count: number; sort: number }
      >();
      for (const p of rows) {
        const d = new Date(p.created_at);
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
            pledgeAmount: Number(p.intended_amount),
            rewardTier: p.reward_tier?.name ?? "—",
            progress: progressFor(p.campaign),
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
