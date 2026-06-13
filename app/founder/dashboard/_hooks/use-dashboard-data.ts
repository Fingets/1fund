/**
 * Founder dashboard — derived from the logged-in founder's own campaigns.
 *
 * One pass (campaigns owned by me + their campaign_stats rollups + the pledges
 * to them) powers every surface: the summary totals, the funding-progress line
 * (cumulative monthly), and the recent-activity feed. Replaces the static
 * founderDashboard.json. The activity copy is translated at render via
 * useTranslations; raw pledge facts live in state.
 */

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/utils/supabase/client";
import { formatCurrency } from "@/utils/format";
import projectsMock from "@/mock/projects.json";
import type {
  FounderDashboardData,
  DashboardSummary,
  FundingProgressDataPoint,
  RecentActivity,
} from "../_types/dashboard.types";

const RECENT_ACTIVITY_LIMIT = 6;

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MOCK_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  (projectsMock as { id: string; name: string }[]).map((p) => [
    slugify(p.name),
    p.id,
  ]),
);

type CampaignRow = { id: string; status: string };
type PledgeRow = {
  id: string;
  amount: number;
  pledged_at: string;
  backer_id: string;
  backer: { name: string } | null;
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
export function useDashboardData(): FounderDashboardData & { loading: boolean } {
  const t = useTranslations("founderDashboard.dashboard.recentActivity");
  const [state, setState] = useState<DashboardState>({
    summary: EMPTY_SUMMARY,
    fundingProgress: [],
    activity: [],
    loading: true,
  });

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setState((s) => ({ ...s, loading: false }));
        return;
      }

      const { data: campaignData } = await supabase
        .from("campaigns")
        .select("id, status")
        .eq("owner_id", user.id);
      const campaigns = (campaignData ?? []) as unknown as CampaignRow[];
      const campaignIds = campaigns.map((c) => c.id);

      const [{ data: statsData }, { data: pledgeData }] = await Promise.all([
        campaignIds.length
          ? supabase
              .from("campaign_stats")
              .select("campaign_id, funds_raised, backers_count")
              .in("campaign_id", campaignIds)
          : Promise.resolve({ data: [] as { funds_raised: number }[] }),
        campaignIds.length
          ? supabase
              .from("pledges")
              .select(
                "id, amount, pledged_at, backer_id, backer:profiles(name), campaign:campaigns(slug, name)",
              )
              .in("campaign_id", campaignIds)
              .order("pledged_at", { ascending: true })
          : Promise.resolve({ data: [] as unknown[] }),
      ]);

      const stats = (statsData ?? []) as {
        funds_raised: number;
        backers_count: number;
      }[];
      const pledges = (pledgeData ?? []) as unknown as PledgeRow[];

      const summary: DashboardSummary = {
        totalProjects: campaigns.length,
        totalFundsRaised: stats.reduce((s, r) => s + Number(r.funds_raised), 0),
        activeCampaigns: campaigns.filter((c) => c.status === "active").length,
        totalSupporters: new Set(pledges.map((p) => p.backer_id)).size,
      };

      // Funding progress — cumulative running total, one point per month.
      const monthly = new Map<
        string,
        { month: string; amount: number; sort: number }
      >();
      for (const p of pledges) {
        const d = new Date(p.pledged_at);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        const entry = monthly.get(key) ?? {
          month: d.toLocaleDateString("en-US", { month: "short" }),
          amount: 0,
          sort: d.getFullYear() * 12 + d.getMonth(),
        };
        entry.amount += Number(p.amount);
        monthly.set(key, entry);
      }
      let running = 0;
      const fundingProgress: FundingProgressDataPoint[] = [...monthly.values()]
        .sort((a, b) => a.sort - b.sort)
        .map(({ month, amount }) => {
          running += amount;
          return { month, raised: running };
        });

      // Recent activity — newest pledges first.
      const activity: ActivityFact[] = [...pledges]
        .reverse()
        .slice(0, RECENT_ACTIVITY_LIMIT)
        .map((p) => ({
          id: p.id,
          backerName: p.backer?.name ?? "—",
          amountUZS: Number(p.amount),
          campaignSlug: p.campaign?.slug ?? "",
          campaignName: p.campaign?.name ?? "—",
          pledgedAt: p.pledged_at,
        }));

      if (active) {
        setState({ summary, fundingProgress, activity, loading: false });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const recentActivity: RecentActivity[] = state.activity.map((a) => ({
    id: a.id,
    type: "support",
    title: t("newSupporterTitle"),
    description: t("newSupporterDescription", {
      name: a.backerName,
      amount: formatCurrency(a.amountUZS),
    }),
    timestamp: a.pledgedAt,
    projectId: MOCK_ID_BY_SLUG[a.campaignSlug] ?? a.campaignSlug,
    projectName: a.campaignName,
  }));

  return {
    summary: state.summary,
    analytics: ZERO_ANALYTICS,
    fundingProgress: state.fundingProgress,
    recentActivity,
    loading: state.loading,
  };
}
