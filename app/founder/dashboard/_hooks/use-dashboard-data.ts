/**
 * Hook for managing dashboard data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import founderDashboardData from "@/mock/founderDashboard.json";
import type { FounderDashboardData } from "../_types/dashboard.types";

/**
 * Hook to get dashboard data
 * This abstracts the data source - could be mock, API, cache, etc.
 */
export function useDashboardData(): FounderDashboardData {
  return useMemo(() => {
    // Type assertion for mock data
    // In production, this would be replaced with API call
    return founderDashboardData as FounderDashboardData;
  }, []);
}
