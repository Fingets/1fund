/**
 * Hook for managing analytics data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import founderAnalyticsData from "@/mock/founderAnalytics.json";
import type { FounderAnalyticsData } from "../_types/analytics.types";

/**
 * Hook to get analytics data
 * This abstracts the data source - could be mock, API, cache, etc.
 */
export function useAnalyticsData(): FounderAnalyticsData {
  return useMemo(() => {
    // Type assertion for mock data
    // In production, this would be replaced with API call
    return founderAnalyticsData as FounderAnalyticsData;
  }, []);
}
