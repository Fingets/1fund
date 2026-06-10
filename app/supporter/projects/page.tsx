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

import { ProjectsFilters, ProjectsGrid } from "./_components";
import { useProjectsData } from "./_hooks/use-projects-data";
import { useProjectsFilter } from "./_hooks/use-projects-filter";

/**
 * Browse Projects Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches projects data via custom hook
 * 2. Manages filtering via custom hook
 * 3. Composes UI components
 */
export default function BrowseProjects() {
  const projects = useProjectsData();
  const {
    filters,
    setFilters,
    categories,
    statuses,
    filteredProjects,
    hasActiveFilters,
    resetFilters,
  } = useProjectsFilter(projects);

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
