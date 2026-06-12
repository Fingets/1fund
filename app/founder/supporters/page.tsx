/**
 * Supporters Page
 *
 * Orchestration-only page component that composes supporter management views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-supporters-data.ts
 * - Filtering logic: _hooks/use-supporters-filter.ts
 * - UI components: _components/
 * - Type definitions: _types/supporters.types.ts
 * - Shared utilities: utils/format.ts, utils/date.ts (global)
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  SupportersHeader,
  SupportersSummaryCards,
  SupporterEngagementCard,
  ProjectFilter,
  SupportersTable,
} from "./_components";
import { useSupportersData } from "./_hooks/use-supporters-data";
import { useSupportersFilter } from "./_hooks/use-supporters-filter";

/**
 * Supporters Page Component
 *
 * Minimal orchestration layer that:
 * 1. Manages filter state
 * 2. Fetches data via custom hook
 * 3. Applies filters via custom hook
 * 4. Composes UI components
 */
export default function SupportersPage() {
  const tLoader = useTranslations("shared.loader");
  // State management - local to page
  const [selectedProject, setSelectedProject] = useState<string>("all");

  // Data layer - supporters of the logged-in founder's campaigns (Supabase)
  const { supporters, loading } = useSupportersData();

  // Filtering and calculations
  const { projects, filteredSupporters, totalPledged, tiersClaimed } =
    useSupportersFilter(supporters, selectedProject);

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
      <SupportersHeader />

      {/* Summary Cards */}
      <SupportersSummaryCards
        totalSupporters={filteredSupporters.length}
        totalPledged={totalPledged}
        tiersClaimed={tiersClaimed}
      />

      {/* Supporter base engagement (all supporters, independent of filter) */}
      <SupporterEngagementCard supporters={supporters} />

      {/* Project Filter */}
      <ProjectFilter
        selectedProject={selectedProject}
        projects={projects}
        onProjectChange={setSelectedProject}
      />

      {/* Supporters Table */}
      <SupportersTable
        supporters={filteredSupporters}
        selectedProject={selectedProject}
      />
    </div>
  );
}
