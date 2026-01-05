/**
 * Hook for filtering projects
 * Encapsulates filtering logic and filter options
 */

import { useMemo, useState } from "react";
import type { Project, ProjectFilterState } from "../_types/project.types";

const initialFilterState: ProjectFilterState = {
  industry: "",
  stage: "",
  fundingGoalMin: "",
  fundingGoalMax: "",
  equityAvailable: "",
};

/**
 * Hook to manage project filtering
 */
export function useProjectsFilter(projects: Project[]) {
  const [filters, setFilters] =
    useState<ProjectFilterState>(initialFilterState);

  const industries = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))),
    [projects],
  );

  const stages = useMemo(
    () => Array.from(new Set(projects.map((p) => p.stage))),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (filters.industry && project.category !== filters.industry) {
        return false;
      }
      if (filters.stage && project.stage !== filters.stage) {
        return false;
      }
      if (filters.fundingGoalMin) {
        const min = parseInt(filters.fundingGoalMin);
        if (project.fundingGoal < min) return false;
      }
      if (filters.fundingGoalMax) {
        const max = parseInt(filters.fundingGoalMax);
        if (project.fundingGoal > max) return false;
      }
      if (filters.equityAvailable) {
        const equity = parseFloat(filters.equityAvailable);
        if (project.equityForSale < equity) return false;
      }
      return true;
    });
  }, [projects, filters]);

  const hasActiveFilters = Object.values(filters).some((value) => value !== "");

  const resetFilters = () => {
    setFilters(initialFilterState);
  };

  return {
    filters,
    setFilters,
    industries,
    stages,
    filteredProjects,
    hasActiveFilters,
    resetFilters,
  };
}
