/**
 * Supporter Dashboard Page
 *
 * Orchestration-only page component that composes supporter dashboard views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-dashboard-data.ts
 * - Support metrics: _hooks/use-support-metrics.ts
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
  CampaignsByCategoryChart,
  CampaignUpdatesFeed,
  DashboardHeader,
  SummaryCards,
  SupportActivityChart,
  SupportedCampaigns,
} from "./_components";
import { useTranslations } from "next-intl";
import { useSupporterDashboard } from "./_hooks/use-dashboard-data";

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
 * Supporter Dashboard Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches data via custom hooks
 * 2. Composes UI components
 * 3. Handles page layout
 */
export default function SupporterDashboard() {
  const tLoader = useTranslations("shared.loader");
  // Data layer - one per-user fetch powering every surface
  const {
    summary,
    supportActivity,
    supportedCampaigns,
    pledges,
    feed,
    projectsWithNewUpdates,
    loading,
  } = useSupporterDashboard();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted">
        {tLoader("loading")}…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <DashboardHeader campaignsSupported={summary.campaignsSupported} />

      {/* Summary Cards */}
      <SummaryCards summary={summary} />

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* My Support Activity */}
        <SupportActivityChart data={supportActivity} delay={0} />

        {/* Campaigns by Category */}
        <CampaignsByCategoryChart pledges={pledges} delay={0.1} />

        {/* Campaigns I'm Supporting */}
        <SupportedCampaigns
          campaigns={supportedCampaigns}
          newUpdateProjectIds={projectsWithNewUpdates}
          delay={0.4}
        />

        {/* Updates From Your Campaigns */}
        <CampaignUpdatesFeed feed={feed} delay={0.5} />
      </div>
    </div>
  );
}
