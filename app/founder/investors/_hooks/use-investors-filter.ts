/**
 * Hook for filtering and calculating investor statistics
 * Encapsulates filtering logic and aggregate calculations
 */

import { useMemo } from "react";
import type { Investor } from "../_types/investors.types";

interface UseInvestorsFilterReturn {
  projects: string[];
  filteredInvestors: Investor[];
  totalInvested: number;
  totalEquity: number;
}

/**
 * Hook to filter investors by project and calculate aggregates
 */
export function useInvestorsFilter(
  investors: Investor[],
  selectedProject: string,
): UseInvestorsFilterReturn {
  const projects = useMemo(() => {
    return Array.from(new Set(investors.map((inv) => inv.projectName)));
  }, [investors]);

  const filteredInvestors = useMemo(() => {
    if (selectedProject === "all") return investors;
    return investors.filter((inv) => inv.projectName === selectedProject);
  }, [investors, selectedProject]);

  const totalInvested = useMemo(() => {
    return filteredInvestors.reduce((sum, inv) => sum + inv.amountInvested, 0);
  }, [filteredInvestors]);

  const totalEquity = useMemo(() => {
    return filteredInvestors.reduce((sum, inv) => sum + inv.equityOwned, 0);
  }, [filteredInvestors]);

  return {
    projects,
    filteredInvestors,
    totalInvested,
    totalEquity,
  };
}
