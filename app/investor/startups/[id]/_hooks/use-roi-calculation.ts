/**
 * Hook for ROI calculation
 * Calculates estimated ROI based on portfolio investment
 */

import { useMemo } from "react";

interface PortfolioItem {
  investedAmount: number;
  equityOwned: number;
}

/**
 * Hook to calculate ROI
 * @param portfolioItem - The portfolio item with investment data
 * @returns ROI percentage
 */
export function useROICalculation(
  portfolioItem: PortfolioItem | null | undefined,
): number {
  return useMemo(() => {
    if (!portfolioItem) return 0;

    const estimatedValuation =
      portfolioItem.investedAmount / (portfolioItem.equityOwned / 100);
    const currentValuation = estimatedValuation * 1.35; // 35% growth assumption
    const roi =
      ((currentValuation - estimatedValuation) / estimatedValuation) * 100;

    return roi;
  }, [portfolioItem]);
}
