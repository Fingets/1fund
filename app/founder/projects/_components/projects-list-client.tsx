"use client";

import { useState } from "react";
import {
  ProjectsHeader,
  StatusFilter,
  ProjectsGrid,
  ProjectsEmptyState,
} from "./index";
import { useProjectsFilter } from "../_hooks/use-projects-filter";
import type { ProjectListItem } from "@/lib/db/projects";

export function FounderProjectsClient({
  projects,
}: {
  projects: ProjectListItem[];
}) {
  const [fundingTypeFilter, setFundingTypeFilter] = useState<string>("all");
  const filteredProjects = useProjectsFilter(projects, fundingTypeFilter);

  return (
    <div className="space-y-6">
      <ProjectsHeader />
      <StatusFilter
        selectedFundingType={fundingTypeFilter}
        onFundingTypeChange={setFundingTypeFilter}
      />
      {filteredProjects.length === 0 ? (
        <ProjectsEmptyState statusFilter={fundingTypeFilter} />
      ) : (
        <ProjectsGrid projects={filteredProjects} />
      )}
    </div>
  );
}
