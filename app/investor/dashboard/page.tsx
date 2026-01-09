/**
 * Investor Dashboard Page
 *
 * Orchestration-only page component that composes investor dashboard views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-dashboard-data.ts
 * - Portfolio calculations: _hooks/use-portfolio-metrics.ts
 * - Chart logic: Reuses analytics/_hooks/use-chart-options.ts
 * - UI components: _components/
 * - Type definitions: _types/dashboard.types.ts
 * - Shared utilities: utils/format.ts (global)
 */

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
} from "./_components";
import {
  useDashboardData,
  usePortfolioData,
} from "./_hooks/use-dashboard-data";
import { usePortfolioMetrics } from "./_hooks/use-portfolio-metrics";

// Register Chart.js components globally
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

/**
 * Investor Dashboard Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches data via custom hooks
 * 2. Calculates metrics via custom hook
 * 3. Composes UI components
 * 4. Handles page layout
 */
export default function InvestorDashboard() {
  // Data layer - single source of truth
  const dashboardData = useDashboardData();
  const portfolio = usePortfolioData();

  // Metrics calculations
  const portfolioMetrics = usePortfolioMetrics(portfolio);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <DashboardHeader />

      {/* Summary Cards */}
      <SummaryCards summary={dashboardData.summary} />

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Portfolio Growth Chart */}
        <PortfolioGrowthChart data={dashboardData.portfolioGrowth} delay={0} />

        {/* Equity Distribution Chart */}
        <EquityDistributionChart portfolio={portfolio} delay={0.1} />

        {/* Active Investments */}
        <ActiveInvestments
          investments={dashboardData.activeInvestments}
          delay={0.4}
        />
      </div>
    </div>
  );
}
