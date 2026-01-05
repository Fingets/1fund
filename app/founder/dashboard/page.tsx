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
 * - Shared utilities: utils/format.ts, utils/time.ts (global)
 */

"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  DashboardHeader,
  SummaryCards,
  FundingProgressChart,
  RecentActivitySection,
  QuickActions,
  AnalyticsSection,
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
  // Data layer - single source of truth
  const dashboardData = useDashboardData();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <DashboardHeader />

      {/* Summary Cards */}
      <SummaryCards summary={dashboardData.summary} />

      {/* Analytics Section */}
      <AnalyticsSection analytics={dashboardData.analytics} delay={0.1} />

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
