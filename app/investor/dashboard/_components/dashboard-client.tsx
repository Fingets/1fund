"use client";

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import {
  ActiveInvestments,
  DashboardHeader,
  EquityDistributionChart,
  PortfolioGrowthChart,
  SummaryCards,
} from "./index";
import type {
  InvestorDashboardData,
  PortfolioItem,
} from "@/lib/db/dashboard";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
);

export function InvestorDashboardClient({
  dashboard,
  portfolio,
}: {
  dashboard: InvestorDashboardData;
  portfolio: PortfolioItem[];
}) {
  return (
    <div className="space-y-6">
      <DashboardHeader />
      <SummaryCards summary={dashboard.summary} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <PortfolioGrowthChart data={dashboard.portfolioGrowth} delay={0} />
        <EquityDistributionChart portfolio={portfolio} delay={0.1} />
        <ActiveInvestments
          investments={dashboard.activeInvestments}
          delay={0.4}
        />
      </div>
    </div>
  );
}
