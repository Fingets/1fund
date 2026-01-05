/**
 * Hook for managing investors data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import projectInvestorsData from "@/mock/projectInvestors.json";
import type { Investor } from "../_types/investors.types";

/**
 * Hook to get investors data
 * This abstracts the data source - could be mock, API, cache, etc.
 */
export function useInvestorsData(): Investor[] {
  return useMemo(() => {
    // Type assertion for mock data
    // In production, this would be replaced with API call
    return projectInvestorsData as Investor[];
  }, []);
}
