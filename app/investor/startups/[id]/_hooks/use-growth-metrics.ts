/**
 * Hook for calculating growth metrics
 * Calculates growth percentages from monthly data
 */

import { useMemo } from "react";
import type { MonthlyGrowthDataPoint } from "../_types/startup.types";

/**
 * Hook to calculate growth percentages
 */
export function useGrowthMetrics(monthlyGrowth: MonthlyGrowthDataPoint[]): {
  userGrowth: number;
  revenueGrowth: number;
} {
  return useMemo(() => {
    if (monthlyGrowth.length === 0) {
      return { userGrowth: 0, revenueGrowth: 0 };
    }

    const first = monthlyGrowth[0];
    const last = monthlyGrowth[monthlyGrowth.length - 1];

    const userGrowth = ((last.users / first.users - 1) * 100).toFixed(0);
    const revenueGrowth = ((last.revenue / first.revenue - 1) * 100).toFixed(0);

    return {
      userGrowth: parseFloat(userGrowth),
      revenueGrowth: parseFloat(revenueGrowth),
    };
  }, [monthlyGrowth]);
}
