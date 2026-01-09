/**
 * Hook for filtering projects by funding type
 * Encapsulates filtering logic for projects list
 */

import { useMemo } from "react";
import type { Project } from "../_types/project.types";

/**
 * Hook to filter projects by funding type
 */
export function useProjectsFilter(
  projects: Project[],
  fundingTypeFilter: string,
): Project[] {
  return useMemo(() => {
    if (fundingTypeFilter === "all") return projects;
    return projects.filter((project) => project.fundingType === fundingTypeFilter);
  }, [projects, fundingTypeFilter]);
}
