/**
 * Analytics Page
 *
 * Orchestration-only page component that composes analytics views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-analytics-data.ts
 * - Chart logic: _hooks/use-chart-options.ts
 * - UI components: _components/
 * - Type definitions: _types/analytics.types.ts
 * - Shared utilities: utils/format.ts (global)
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
  ArcElement,
  BarElement,
} from "chart.js";
import {
  AnalyticsHeader,
  FundingOverTimeChart,
  RewardTierBreakdownChart,
  SupportersGrowthChart,
  MilestoneCompletionChart,
  ProjectPerformanceTable,
} from "./_components";
import { useAnalyticsData } from "./_hooks/use-analytics-data";

// Register Chart.js components globally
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

/**
 * Analytics Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches data via custom hook
 * 2. Composes UI components
 * 3. Handles page layout
 */
export default function AnalyticsPage() {
  // Data layer - single source of truth
  const analyticsData = useAnalyticsData();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <AnalyticsHeader />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FundingOverTimeChart data={analyticsData.fundingOverTime} delay={0} />

        <RewardTierBreakdownChart
          data={analyticsData.rewardTierBreakdown}
          delay={0.1}
        />

        <SupportersGrowthChart
          data={analyticsData.supportersCountGrowth}
          delay={0.2}
        />

        <MilestoneCompletionChart
          data={analyticsData.milestoneCompletion}
          delay={0.3}
        />
      </div>

      {/* Performance Table */}
      <ProjectPerformanceTable
        data={analyticsData.projectPerformance}
        delay={0.4}
      />
    </div>
  );
}
