import { useMemo, useState } from "react";
import type { ProjectListItem } from "@/lib/db/projects";

export type ProjectFilterState = {
  fundingType: string;
  fundingGoalMin: string;
  fundingGoalMax: string;
  equityAvailable: string;
};

const initialFilterState: ProjectFilterState = {
  fundingType: "",
  fundingGoalMin: "",
  fundingGoalMax: "",
  equityAvailable: "",
};

export function useProjectsFilter(projects: ProjectListItem[]) {
  const [filters, setFilters] =
    useState<ProjectFilterState>(initialFilterState);

  const fundingTypes = useMemo(
    () => Array.from(new Set(projects.map((p) => p.fundingType))),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (
        filters.fundingType &&
        project.fundingType !== filters.fundingType
      ) {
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
      if (filters.equityAvailable && project.fundingType === "equity") {
        const equity = parseFloat(filters.equityAvailable);
        if ((project.equityForSale ?? 0) < equity) return false;
      }
      return true;
    });
  }, [projects, filters]);

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== "",
  );

  const resetFilters = () => {
    setFilters(initialFilterState);
  };

  return {
    filters,
    setFilters,
    fundingTypes,
    filteredProjects,
    hasActiveFilters,
    resetFilters,
  };
}
