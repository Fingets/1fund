/**
 * Founder dashboard — derived from the logged-in founder's own campaigns.
 *
 * No-payment launch: every number comes from reservations. One pass (campaigns
 * owned by me + their campaign_interest_stats rollups + the active
 * reservations on them, readable via reservations_owner_read) powers every
 * surface: the summary totals (totalFundsRaised now carries reserved
 * interest), the funding-progress line (cumulative monthly reserved amounts),
 * and the recent-activity feed. The activity copy is translated at render via
 * useTranslations; raw reservation facts live in state.
 */

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { createClient } from "@/utils/supabase/client";
import { formatCurrency } from "@/utils/format";
import { getReservationSupporterNames } from "@/services/profile-lookup-service";
import type {
  FounderDashboardData,
  DashboardSummary,
  FundingProgressDataPoint,
  RecentActivity,
  NeedsAttentionCampaign,
} from "../_types/dashboard.types";

const RECENT_ACTIVITY_LIMIT = 6;

type CampaignRow = { id: string; status: string; name: string; slug: string };
type ReservationRow = {
  id: string;
  intended_amount: number;
  created_at: string;
  supporter_id: string;
  campaign: { slug: string; name: string } | null;
};

/** Raw activity facts; the display strings are built (translated) at render. */
interface ActivityFact {
  id: string;
  backerName: string;
  amountUZS: number;
  campaignSlug: string;
  campaignName: string;
  pledgedAt: string;
}

interface DashboardState {
  summary: DashboardSummary;
  fundingProgress: FundingProgressDataPoint[];
  activity: ActivityFact[];
  needsAttention: NeedsAttentionCampaign[];
  loading: boolean;
}

const EMPTY_SUMMARY: DashboardSummary = {
  totalProjects: 0,
  totalFundsRaised: 0,
  activeCampaigns: 0,
  totalSupporters: 0,
};

const ZERO_ANALYTICS = {
  totalProjectViews: 0,
  totalSupporterViews: 0,
  averageProjectViews: 0,
  conversionRate: 0,
  engagementRate: 0,
  uniqueSupportersViewed: 0,
};

/**
 * Hook to get the founder's dashboard data from Supabase.
 */
export function useDashboardData(): FounderDashboardData & {
  loading: boolean;
} {
  const t = useTranslations("founderDashboard.dashboard.recentActivity");
  const { intlTag } = useDateFormat();
  const [state, setState] = useState<DashboardState>({
    summary: EMPTY_SUMMARY,
    fundingProgress: [],
    activity: [],
    needsAttention: [],
    loading: true,
  });
  const [failure, setFailure] = useState<Error | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setFailure(null);
    void (async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!user) {
          if (active) setState((s) => ({ ...s, loading: false }));
          return;
        }

        const { data: campaignData, error: campaignError } = await supabase
          .from("campaigns")
          .select("id, status, name, slug")
          .eq("owner_id", user.id);
        if (campaignError) throw campaignError;
        const campaigns = (campaignData ?? []) as unknown as CampaignRow[];
        const campaignIds = campaigns.map((c) => c.id);
        // Draft only ever happens via an admin sending a submitted campaign
        // back for changes (the create wizard never produces a draft) — so
        // every draft campaign is, by construction, one the founder needs to
        // act on next.
        const needsAttention: NeedsAttentionCampaign[] = campaigns
          .filter((c) => c.status === "draft")
          .map((c) => ({ slug: c.slug, name: c.name }));

        const [statsResult, reservationResult] = await Promise.all([
          campaignIds.length
            ? supabase
                .from("campaign_interest_stats")
                .select("campaign_id, reserved_interest_amount")
                .in("campaign_id", campaignIds)
            : Promise.resolve({
                data: [] as { reserved_interest_amount: number | null }[],
                error: null,
              }),
          campaignIds.length
            ? supabase
                .from("campaign_reservations")
                .select(
                  "id, intended_amount, created_at, supporter_id, campaign:campaigns(slug, name)",
                )
                .in("campaign_id", campaignIds)
                .eq("status", "active")
                .order("created_at", { ascending: true })
            : Promise.resolve({ data: [] as unknown[], error: null }),
        ]);
        if (statsResult.error) throw statsResult.error;
        if (reservationResult.error) throw reservationResult.error;

        const stats = (statsResult.data ?? []) as {
          reserved_interest_amount: number | null;
        }[];
        const reservations = (reservationResult.data ??
          []) as unknown as ReservationRow[];
        const supporterNames = await getReservationSupporterNames(
          supabase,
          reservations.map((reservation) => reservation.supporter_id),
        );

        const summary: DashboardSummary = {
          totalProjects: campaigns.length,
          // Carries reserved interest (no money moves pre-payments).
          totalFundsRaised: stats.reduce(
            (s, r) => s + Number(r.reserved_interest_amount ?? 0),
            0,
          ),
          activeCampaigns: campaigns.filter((c) => c.status === "active")
            .length,
          totalSupporters: new Set(reservations.map((r) => r.supporter_id))
            .size,
        };

        // Funding progress — cumulative running total of reserved interest,
        // one point per month (bucketed by reservation created_at).
        const monthly = new Map<
          string,
          { month: string; amount: number; sort: number }
        >();
        for (const r of reservations) {
          const d = new Date(r.created_at);
          const key = `${d.getFullYear()}-${d.getMonth()}`;
          const entry = monthly.get(key) ?? {
            month: d.toLocaleDateString(intlTag, { month: "short" }),
            amount: 0,
            sort: d.getFullYear() * 12 + d.getMonth(),
          };
          entry.amount += Number(r.intended_amount);
          monthly.set(key, entry);
        }
        let running = 0;
        const fundingProgress: FundingProgressDataPoint[] = [
          ...monthly.values(),
        ]
          .sort((a, b) => a.sort - b.sort)
          .map(({ month, amount }) => {
            running += amount;
            return { month, raised: running };
          });

        // Recent activity — newest reservations first.
        const activity: ActivityFact[] = [...reservations]
          .reverse()
          .slice(0, RECENT_ACTIVITY_LIMIT)
          .map((r) => ({
            id: r.id,
            backerName: supporterNames.get(r.supporter_id) ?? "—",
            amountUZS: Number(r.intended_amount),
            campaignSlug: r.campaign?.slug ?? "",
            campaignName: r.campaign?.name ?? "—",
            pledgedAt: r.created_at,
          }));

        if (active) {
          setState({
            summary,
            fundingProgress,
            activity,
            needsAttention,
            loading: false,
          });
        }
      } catch (error) {
        if (!active) return;
        setState({
          summary: EMPTY_SUMMARY,
          fundingProgress: [],
          activity: [],
          needsAttention: [],
          loading: false,
        });
        setFailure(
          error instanceof Error
            ? error
            : new Error("Failed to load founder dashboard", { cause: error }),
        );
      }
    })();
    return () => {
      active = false;
    };
  }, [intlTag]);

  if (failure) throw failure;
  const recentActivity: RecentActivity[] = state.activity.map((a) => ({
    id: a.id,
    type: "support",
    title: t("newSupporterTitle"),
    description: t("newSupporterDescription", {
      name: a.backerName,
      amount: formatCurrency(a.amountUZS),
    }),
    timestamp: a.pledgedAt,
    projectId: a.campaignSlug,
    projectName: a.campaignName,
  }));

  return {
    summary: state.summary,
    analytics: ZERO_ANALYTICS,
    fundingProgress: state.fundingProgress,
    recentActivity,
    needsAttention: state.needsAttention,
    loading: state.loading,
  };
}
