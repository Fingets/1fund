"use client";

import { ProjectsFilters, ProjectsGrid } from "./index";
import { useProjectsFilter } from "../_hooks/use-projects-filter";
import type { ProjectListItem } from "@/lib/db/projects";

export function BrowseProjectsClient({
  projects,
}: {
  projects: ProjectListItem[];
}) {
  const {
    filters,
    setFilters,
    fundingTypes,
    filteredProjects,
    hasActiveFilters,
    resetFilters,
  } = useProjectsFilter(projects);

  return (
    <div className="space-y-6">
      <ProjectsFilters
        filters={filters}
        onFiltersChange={setFilters}
        fundingTypes={fundingTypes}
        filteredCount={filteredProjects.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />
      <ProjectsGrid projects={filteredProjects} />
    </div>
  );
}
