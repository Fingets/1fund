/**
 * Dashboard Page
 *
 * Orchestration-only page component that composes dashboard views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-dashboard-data.ts
 * - Chart logic: Reuses analytics/_hooks/use-chart-options.ts
 * - UI components: _components/
 * - Type definitions: _types/dashboard.types.ts
 * - Shared utilities: utils/format.ts, hooks/use-time-ago.ts (global)
 */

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
import LoadingState from "@/components/ui/loading-state";
import {
  DashboardHeader,
  NextActionBanner,
  FundingProgressChart,
  QuickActions,
  RecentActivitySection,
  SummaryCards,
} from "./_components";
import { useDashboardData } from "./_hooks/use-dashboard-data";

// Register Chart.js components globally
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);

/**
 * Dashboard Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches data via custom hook
 * 2. Composes UI components
 * 3. Handles page layout
 */
export default function FounderDashboard() {
  // Data layer - the logged-in founder's campaigns + pledges from Supabase
  const dashboardData = useDashboardData();

  if (dashboardData.loading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <DashboardHeader />

      {/* Next Action — only rendered when a campaign needs attention */}
      <NextActionBanner
        needsAttention={dashboardData.needsAttention}
        delay={0.1}
      />

      {/* Summary Cards */}
      <SummaryCards summary={dashboardData.summary} />

      {/* Funding Progress Chart */}
      <FundingProgressChart data={dashboardData.fundingProgress} delay={0.2} />

      {/* Recent Activity */}
      <RecentActivitySection
        activities={dashboardData.recentActivity}
        delay={0.3}
      />

      {/* Quick Actions */}
      <QuickActions delay={0.4} />
    </div>
  );
}
