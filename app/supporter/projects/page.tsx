/**
 * Supporter Projects List Page
 *
 * Orchestration-only page component that composes project browsing views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-projects-data.ts
 * - Filtering logic: _hooks/use-projects-filter.ts
 * - UI components: _components/
 * - Type definitions: _types/project.types.ts
 * - Shared utilities: utils/format.ts (global)
 */

"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ProjectsFilters, ProjectsGrid } from "./_components";
import { useProjectsData } from "./_hooks/use-projects-data";
import { useProjectsFilter } from "./_hooks/use-projects-filter";

/**
 * Browse Projects Content
 *
 * Minimal orchestration layer that:
 * 1. Reads the optional ?category= preselect (landing category strip links)
 * 2. Fetches projects data via custom hook
 * 3. Manages filtering via custom hook
 * 4. Composes UI components
 */
function BrowseProjectsContent() {
  const tLoader = useTranslations("shared.loader");
  const searchParams = useSearchParams();
  const { projects, loading } = useProjectsData();
  const {
    filters,
    setFilters,
    categories,
    statuses,
    filteredProjects,
    hasActiveFilters,
    resetFilters,
  } = useProjectsFilter(projects, searchParams.get("category") ?? "");

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted">
        {tLoader("loading")}…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters Panel */}
      <ProjectsFilters
        filters={filters}
        onFiltersChange={setFilters}
        categories={categories}
        statuses={statuses}
        filteredCount={filteredProjects.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      {/* Projects Grid */}
      <ProjectsGrid projects={filteredProjects} />
    </div>
  );
}

// useSearchParams requires a Suspense boundary for static rendering
export default function BrowseProjects() {
  return (
    <Suspense>
      <BrowseProjectsContent />
    </Suspense>
  );
}
