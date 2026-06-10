/**
 * Hook for calculating support metrics
 * Encapsulates pledge aggregate calculations
 */

import { useMemo } from "react";
import type { PledgeItem } from "../_types/dashboard.types";

export interface SupportMetrics {
  totalPledged: number;
  successfulCampaigns: number;
  inProgressCampaigns: number;
}

/**
 * Hook to calculate support metrics
 */
export function useSupportMetrics(pledges: PledgeItem[]): SupportMetrics {
  return useMemo(() => {
    const totalPledged = pledges.reduce(
      (sum, item) => sum + item.pledgeAmount,
      0,
    );

    const successfulCampaigns = pledges.filter(
      (item) => item.projectStatus === "Completed",
    ).length;

    const inProgressCampaigns = pledges.filter(
      (item) => item.projectStatus === "In Progress",
    ).length;

    return {
      totalPledged,
      successfulCampaigns,
      inProgressCampaigns,
    };
  }, [pledges]);
}
