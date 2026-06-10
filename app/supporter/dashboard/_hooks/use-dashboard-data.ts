/**
 * Hook for managing supporter dashboard data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import supporterDashboardData from "@/mock/supporterDashboard.json";
import pledgesData from "@/mock/supporterPledges.json";
import type {
  SupporterDashboardData,
  PledgeItem,
} from "../_types/dashboard.types";

/**
 * Hook to get dashboard data
 */
export function useDashboardData(): SupporterDashboardData {
  return useMemo(() => {
    return supporterDashboardData as SupporterDashboardData;
  }, []);
}

/**
 * Hook to get the supporter's pledges
 */
export function usePledgesData(): PledgeItem[] {
  return useMemo(() => {
    return pledgesData.pledges as PledgeItem[];
  }, []);
}
