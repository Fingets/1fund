/**
 * Projects List Page
 *
 * Orchestration-only page component that composes projects list views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-projects-data.ts
 * - Filtering logic: _hooks/use-projects-filter.ts
 * - UI components: _components/
 * - Type definitions: _types/project.types.ts
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ProjectsHeader,
  StatusFilter,
  ProjectsGrid,
  ProjectsEmptyState,
} from "./_components";
import { useProjectsData } from "./_hooks/use-projects-data";
import { useProjectsFilter } from "./_hooks/use-projects-filter";

/**
 * Projects List Page Component
 *
 * Minimal orchestration layer that:
 * 1. Manages filter state
 * 2. Fetches data via custom hook
 * 3. Applies filters via custom hook
 * 4. Composes UI components
 */
export default function MyProjects() {
  const tLoader = useTranslations("shared.loader");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Data layer - the logged-in founder's campaigns from Supabase
  const { projects, loading } = useProjectsData();

  // Filtering
  const filteredProjects = useProjectsFilter(projects, statusFilter);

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
      <ProjectsHeader />

      {/* Funding Type Filter */}
      <StatusFilter
        selectedStatus={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {/* Projects Grid or Empty State */}
      {filteredProjects.length === 0 ? (
        <ProjectsEmptyState statusFilter={statusFilter} />
      ) : (
        <ProjectsGrid projects={filteredProjects} />
      )}
    </div>
  );
}
