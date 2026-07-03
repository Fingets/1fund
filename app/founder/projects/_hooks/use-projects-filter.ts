/**
 * Hook for filtering campaigns by status
 */

import { useMemo } from "react";
import type { Project } from "../_types/project.types";

function getDaysLeft(endDate?: string): number {
  if (!endDate) return 0;
  const diff = new Date(endDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function getCampaignStatus(project: Project): string {
  // Pre-live lifecycle states are stored, not derived (review gate — A3).
  if (
    project.storedStatus === "submitted" ||
    project.storedStatus === "draft" ||
    project.storedStatus === "cancelled"
  ) {
    return project.storedStatus;
  }
  const progress =
    project.fundingGoal > 0
      ? (project.fundsRaised / project.fundingGoal) * 100
      : 0;
  const daysLeft = getDaysLeft(project.campaignEndDate);
  if (progress >= 100) return "successful";
  if (daysLeft === 0) return "ended";
  return "active";
}

export function useProjectsFilter(
  projects: Project[],
  statusFilter: string,
): Project[] {
  return useMemo(() => {
    if (statusFilter === "all") return projects;
    return projects.filter(
      (project) => getCampaignStatus(project) === statusFilter,
    );
  }, [projects, statusFilter]);
}
