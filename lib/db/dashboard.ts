/**
 * Dashboard aggregation queries. These are read-heavy and run on every
 * dashboard load — keep them lean.
 *
 * Many of the metrics depend on the `investments` table which won't have
 * rows until Phase 3 (Click + Payme integration). Until then, those values
 * are correctly zero and the UI handles empty state.
 */

import "server-only";
import { createClient } from "@/lib/supabase/server";

// ---------------------------------------------------------------------------
// Founder dashboard
// ---------------------------------------------------------------------------

export type FounderSummary = {
  totalProjects: number;
  liveProjects: number;
  totalFundsRaised: number;
  activeInvestors: number;
};

export type FounderAnalytics = {
  totalProjectViews: number;
  totalInvestorViews: number;
  averageProjectViews: number;
  conversionRate: number;
  engagementRate: number;
  uniqueInvestorsViewed: number;
};

export type FundingProgressPoint = { month: string; raised: number };

export type RecentActivityItem = {
  id: string;
  type: "investment" | "message" | "milestone";
  title: string;
  description: string;
  timestamp: string;
  projectId: string;
  projectName: string;
};

export type FounderDashboardData = {
  summary: FounderSummary;
  analytics: FounderAnalytics;
  fundingProgress: FundingProgressPoint[];
  recentActivity: RecentActivityItem[];
};

export async function getFounderDashboard(
  founderId: string,
): Promise<FounderDashboardData> {
  const supabase = await createClient();

  const { data: projects, error: projectsError } = await supabase
    .from("projects")
    .select("id, name, funds_raised_uzs, equity_sold, status")
    .eq("founder_id", founderId);

  if (projectsError) throw projectsError;

  type ProjectRow = {
    id: string;
    name: string;
    funds_raised_uzs: number | string;
    equity_sold: number | string;
    status: "draft" | "under_review" | "live" | "funded" | "closed" | "rejected";
  };
  const rows = (projects ?? []) as ProjectRow[];
  const projectIds = rows.map((p) => p.id);
  // funds_raised only counts on projects that actually raised — drafts and
  // rejected projects have $0 anyway, but we filter explicitly so a future
  // bug populating `funds_raised_uzs` on a rejected project can't inflate
  // the headline number.
  const RAISING_STATUSES: ProjectRow["status"][] = ["live", "funded", "closed"];
  const raisingProjects = rows.filter((p) =>
    RAISING_STATUSES.includes(p.status),
  );
  const summary: FounderSummary = {
    totalProjects: rows.length,
    liveProjects: rows.filter(
      (p) => p.status === "live" || p.status === "funded",
    ).length,
    totalFundsRaised: raisingProjects.reduce(
      (acc, p) => acc + Number(p.funds_raised_uzs ?? 0),
      0,
    ),
    activeInvestors: 0,
  };

  // Distinct investors across this founder's projects.
  if (projectIds.length > 0) {
    const { data: investments } = await supabase
      .from("investments")
      .select("investor_id")
      .in("project_id", projectIds)
      .in("status", ["escrowed", "released"]);
    summary.activeInvestors = new Set(
      (investments ?? []).map((i) => i.investor_id),
    ).size;
  }

  return {
    summary,
    // Analytics tracking lands in a later phase; return zeroed shape so the
    // existing UI cards render without conditionals.
    analytics: {
      totalProjectViews: 0,
      totalInvestorViews: 0,
      averageProjectViews: 0,
      conversionRate: 0,
      engagementRate: 0,
      uniqueInvestorsViewed: 0,
    },
    fundingProgress: await getFounderFundingProgress(projectIds, supabase),
    recentActivity: [],
  };
}

async function getFounderFundingProgress(
  projectIds: string[],
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<FundingProgressPoint[]> {
  if (projectIds.length === 0) return [];

  const { data: investments } = await supabase
    .from("investments")
    .select("amount_uzs, created_at")
    .in("project_id", projectIds)
    .in("status", ["escrowed", "released"]);

  const buckets = new Map<string, number>();
  for (const row of investments ?? []) {
    const month = (row.created_at as string).slice(0, 7); // YYYY-MM (UTC)
    buckets.set(month, (buckets.get(month) ?? 0) + Number(row.amount_uzs));
  }
  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, raised]) => ({ month, raised }));
}

// ---------------------------------------------------------------------------
// Investor dashboard
// ---------------------------------------------------------------------------

export type InvestorSummary = {
  totalInvested: number;
  activeInvestments: number;
  totalEquityOwned: number;
  projectsWatched: number;
};

export type PortfolioItem = {
  projectId: string;
  projectName: string;
  category: string;
  investedAmount: number;
  equityOwned: number;
  projectStatus: string;
};

export type PortfolioGrowthPoint = { month: string; value: number };

export type ActiveInvestment = {
  id: string;
  projectName: string;
  investedAmount: number;
  equityOwned: number;
  progress: number;
};

export type InvestorDashboardData = {
  summary: InvestorSummary;
  portfolioGrowth: PortfolioGrowthPoint[];
  activeInvestments: ActiveInvestment[];
};

export async function getInvestorDashboard(
  investorId: string,
): Promise<{ dashboard: InvestorDashboardData; portfolio: PortfolioItem[] }> {
  const supabase = await createClient();

  const { data: investments, error } = await supabase
    .from("investments")
    .select(
      `
        id, amount_uzs, status, created_at, project_id,
        project:projects!investments_project_id_fkey(
          id, name, funding_goal_uzs, funds_raised_uzs,
          equity_for_sale, status, tags
        )
      `,
    )
    .eq("investor_id", investorId)
    .in("status", ["escrowed", "released"]);

  if (error) throw error;

  type Row = {
    id: string;
    amount_uzs: number;
    status: string;
    created_at: string;
    project_id: string;
    project: {
      id: string;
      name: string;
      funding_goal_uzs: number;
      funds_raised_uzs: number;
      equity_for_sale: number | null;
      status: string;
      tags: string[];
    } | null;
  };

  // Supabase JS infers the joined `project` as an array (many-to-one FK is
  // ambiguous without generated types). Cast through unknown.
  const rows = (investments ?? []) as unknown as Row[];

  const totalInvested = rows.reduce(
    (acc, r) => acc + Number(r.amount_uzs ?? 0),
    0,
  );
  const distinctProjectIds = new Set(rows.map((r) => r.project_id));
  const totalEquityOwned = rows.reduce((acc, r) => {
    const p = r.project;
    if (!p || !p.equity_for_sale || p.funding_goal_uzs === 0) return acc;
    const share = Number(r.amount_uzs) / Number(p.funding_goal_uzs);
    return acc + share * Number(p.equity_for_sale);
  }, 0);

  const portfolio: PortfolioItem[] = rows
    .filter((r) => r.project !== null)
    .map((r) => {
      const p = r.project!;
      const equityOwned =
        p.equity_for_sale && p.funding_goal_uzs > 0
          ? (Number(r.amount_uzs) / Number(p.funding_goal_uzs)) *
            Number(p.equity_for_sale)
          : 0;
      return {
        projectId: p.id,
        projectName: p.name,
        category: p.tags?.[0] ?? "Other",
        investedAmount: Number(r.amount_uzs),
        equityOwned: Math.round(equityOwned * 100) / 100,
        projectStatus: p.status,
      };
    });

  const activeInvestments: ActiveInvestment[] = rows
    .filter((r) => r.project !== null)
    .map((r) => {
      const p = r.project!;
      const progress =
        p.funding_goal_uzs > 0
          ? Math.min(
              100,
              Math.round(
                (Number(p.funds_raised_uzs) / Number(p.funding_goal_uzs)) *
                  100,
              ),
            )
          : 0;
      const equityOwned =
        p.equity_for_sale && p.funding_goal_uzs > 0
          ? Math.round(
              (Number(r.amount_uzs) / Number(p.funding_goal_uzs)) *
                Number(p.equity_for_sale) *
                100,
            ) / 100
          : 0;
      return {
        id: r.id,
        projectName: p.name,
        investedAmount: Number(r.amount_uzs),
        equityOwned,
        progress,
      };
    });

  const portfolioGrowth = bucketByMonthCumulative(
    rows.map((r) => ({ ts: r.created_at, amount: Number(r.amount_uzs) })),
  );

  return {
    dashboard: {
      summary: {
        totalInvested,
        activeInvestments: rows.length,
        totalEquityOwned: Math.round(totalEquityOwned * 100) / 100,
        projectsWatched: distinctProjectIds.size,
      },
      portfolioGrowth,
      activeInvestments,
    },
    portfolio,
  };
}

function bucketByMonthCumulative(
  rows: Array<{ ts: string; amount: number }>,
): PortfolioGrowthPoint[] {
  const buckets = new Map<string, number>();
  for (const r of rows) {
    const month = r.ts.slice(0, 7);
    buckets.set(month, (buckets.get(month) ?? 0) + r.amount);
  }
  let running = 0;
  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => {
      running += amount;
      return { month, value: running };
    });
}
