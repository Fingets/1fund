/**
 * Hook for calculating portfolio metrics
 * Encapsulates portfolio calculation logic
 */

import { useMemo } from "react";
import type { PortfolioItem } from "../_types/dashboard.types";

export interface PortfolioMetrics {
  totalPortfolioValue: number;
  averageEquity: number;
  completedInvestments: number;
  inProgressInvestments: number;
}

/**
 * Hook to calculate portfolio metrics
 */
export function usePortfolioMetrics(
  portfolio: PortfolioItem[],
): PortfolioMetrics {
  return useMemo(() => {
    const totalPortfolioValue = portfolio.reduce(
      (sum, item) => sum + item.investedAmount,
      0,
    );

    const averageEquity =
      portfolio.length > 0
        ? portfolio.reduce((sum, item) => sum + item.equityOwned, 0) /
          portfolio.length
        : 0;

    const completedInvestments = portfolio.filter(
      (item) => item.projectStatus === "Completed",
    ).length;

    const inProgressInvestments = portfolio.filter(
      (item) => item.projectStatus === "In Progress",
    ).length;

    return {
      totalPortfolioValue,
      averageEquity,
      completedInvestments,
      inProgressInvestments,
    };
  }, [portfolio]);
}
