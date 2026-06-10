/**
 * Hook for filtering and calculating supporter statistics
 * Encapsulates filtering logic and aggregate calculations
 */

import { useMemo } from "react";
import type { Supporter } from "../_types/supporters.types";

interface UseSupportersFilterReturn {
  projects: string[];
  filteredSupporters: Supporter[];
  totalPledged: number;
  tiersClaimed: number;
}

/**
 * Hook to filter supporters by project and calculate aggregates
 */
export function useSupportersFilter(
  supporters: Supporter[],
  selectedProject: string,
): UseSupportersFilterReturn {
  const projects = useMemo(() => {
    return Array.from(new Set(supporters.map((inv) => inv.projectName)));
  }, [supporters]);

  const filteredSupporters = useMemo(() => {
    if (selectedProject === "all") return supporters;
    return supporters.filter((inv) => inv.projectName === selectedProject);
  }, [supporters, selectedProject]);

  const totalPledged = useMemo(() => {
    return filteredSupporters.reduce((sum, inv) => sum + inv.pledgeAmount, 0);
  }, [filteredSupporters]);

  const tiersClaimed = useMemo(() => {
    return new Set(filteredSupporters.map((inv) => inv.rewardTier)).size;
  }, [filteredSupporters]);

  return {
    projects,
    filteredSupporters,
    totalPledged,
    tiersClaimed,
  };
}
