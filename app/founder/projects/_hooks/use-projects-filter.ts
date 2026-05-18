import { useMemo } from "react";
import type { ProjectListItem } from "@/lib/db/projects";

export function useProjectsFilter(
  projects: ProjectListItem[],
  fundingTypeFilter: string,
): ProjectListItem[] {
  return useMemo(() => {
    if (fundingTypeFilter === "all") return projects;
    return projects.filter(
      (project) => project.fundingType === fundingTypeFilter,
    );
  }, [projects, fundingTypeFilter]);
}
