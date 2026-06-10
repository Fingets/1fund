/**
 * Hook for filtering campaigns
 * Encapsulates filtering logic and filter options
 */

import { useMemo, useState } from "react";
import type { Project, ProjectFilterState } from "../_types/project.types";

const initialFilterState: ProjectFilterState = {
  category: "",
  fundingGoalMin: "",
  fundingGoalMax: "",
  status: "",
};

const ENDING_SOON_DAYS = 14;

function getDaysLeft(endDate?: string): number {
  if (!endDate) return 0;
  const diff = new Date(endDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function getCampaignStatus(project: Project): string {
  if (project.progress >= 100) return "Fully Funded";
  if (getDaysLeft(project.campaignEndDate) <= ENDING_SOON_DAYS) {
    return "Ending Soon";
  }
  return "Active";
}

/**
 * Hook to manage campaign filtering
 */
export function useProjectsFilter(projects: Project[]) {
  const [filters, setFilters] =
    useState<ProjectFilterState>(initialFilterState);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(projects.map((p) => p.category).filter(Boolean)),
      ) as string[],
    [projects],
  );

  const statuses = ["Active", "Ending Soon", "Fully Funded"];

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (filters.category && project.category !== filters.category) {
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
      if (filters.status && getCampaignStatus(project) !== filters.status) {
        return false;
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
    categories,
    statuses,
    filteredProjects,
    hasActiveFilters,
    resetFilters,
  };
}
