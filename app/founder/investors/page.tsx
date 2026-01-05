/**
 * Investors Page
 *
 * Orchestration-only page component that composes investor management views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-investors-data.ts
 * - Filtering logic: _hooks/use-investors-filter.ts
 * - UI components: _components/
 * - Type definitions: _types/investors.types.ts
 * - Shared utilities: utils/format.ts, utils/date.ts (global)
 */

"use client";

import { useState } from "react";
import {
  InvestorsHeader,
  InvestorsSummaryCards,
  ProjectFilter,
  InvestorsTable,
} from "./_components";
import { useInvestorsData } from "./_hooks/use-investors-data";
import { useInvestorsFilter } from "./_hooks/use-investors-filter";

/**
 * Investors Page Component
 *
 * Minimal orchestration layer that:
 * 1. Manages filter state
 * 2. Fetches data via custom hook
 * 3. Applies filters via custom hook
 * 4. Composes UI components
 */
export default function InvestorsPage() {
  // State management - local to page
  const [selectedProject, setSelectedProject] = useState<string>("all");

  // Data layer - single source of truth
  const investors = useInvestorsData();

  // Filtering and calculations
  const { projects, filteredInvestors, totalInvested, totalEquity } =
    useInvestorsFilter(investors, selectedProject);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <InvestorsHeader />

      {/* Summary Cards */}
      <InvestorsSummaryCards
        totalInvestors={filteredInvestors.length}
        totalInvested={totalInvested}
        totalEquity={totalEquity}
      />

      {/* Project Filter */}
      <ProjectFilter
        selectedProject={selectedProject}
        projects={projects}
        onProjectChange={setSelectedProject}
      />

      {/* Investors Table */}
      <InvestorsTable
        investors={filteredInvestors}
        selectedProject={selectedProject}
      />
    </div>
  );
}
