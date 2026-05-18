"use client";

import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import {
  DashboardHeader,
  FundingProgressChart,
  QuickActions,
  RecentActivitySection,
  SummaryCards,
} from "./index";
import type { FounderDashboardData } from "@/lib/db/dashboard";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);

export function FounderDashboardClient({
  data,
}: {
  data: FounderDashboardData;
}) {
  return (
    <div className="space-y-6">
      <DashboardHeader />
      <SummaryCards summary={data.summary} />
      <FundingProgressChart data={data.fundingProgress} delay={0.2} />
      <RecentActivitySection activities={data.recentActivity} delay={0.3} />
      <QuickActions delay={0.4} />
    </div>
  );
}
