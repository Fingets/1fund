/**
 * Hook for managing supporters data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import projectSupportersData from "@/mock/projectSupporters.json";
import type { Supporter } from "../_types/supporters.types";

/**
 * Hook to get supporters data
 * This abstracts the data source - could be mock, API, cache, etc.
 */
export function useSupportersData(): Supporter[] {
  return useMemo(() => {
    // Type assertion for mock data
    // In production, this would be replaced with API call
    return projectSupportersData as Supporter[];
  }, []);
}
