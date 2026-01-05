/**
 * Hook for filtering projects by status
 * Encapsulates filtering logic for projects list
 */

import { useMemo } from "react";
import type { Project } from "../_types/project.types";

/**
 * Hook to filter projects by status
 */
export function useProjectsFilter(
  projects: Project[],
  statusFilter: string,
): Project[] {
  return useMemo(() => {
    if (statusFilter === "all") return projects;
    return projects.filter((project) => project.status === statusFilter);
  }, [projects, statusFilter]);
}
