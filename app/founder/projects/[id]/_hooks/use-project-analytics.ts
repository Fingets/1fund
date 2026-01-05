/**
 * Hook for project-specific analytics data
 */

import { useMemo } from "react";
import projectInvestorsData from "@/mock/projectInvestors.json";

interface UseProjectAnalyticsReturn {
  investorCount: number;
  daysLeft: number;
}

/**
 * Hook to get analytics data for a specific project
 */
export function useProjectAnalytics(
  projectId: string,
  campaignEndDate?: string,
): UseProjectAnalyticsReturn {
  const investorCount = useMemo(() => {
    return projectInvestorsData.filter((inv) => inv.projectId === projectId)
      .length;
  }, [projectId]);

  const daysLeft = useMemo(() => {
    if (!campaignEndDate) {
      // Default to 90 days from now if no end date provided
      const defaultEndDate = new Date();
      defaultEndDate.setDate(defaultEndDate.getDate() + 90);
      campaignEndDate = defaultEndDate.toISOString();
    }

    const endDate = new Date(campaignEndDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays > 0 ? diffDays : 0;
  }, [campaignEndDate]);

  return {
    investorCount,
    daysLeft,
  };
}
