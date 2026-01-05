/**
 * Hook for managing investor dashboard data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import investorDashboardData from "@/mock/investorDashboard.json";
import portfolioData from "@/mock/investorPortfolio.json";
import type {
  InvestorDashboardData,
  PortfolioItem,
} from "../_types/dashboard.types";

/**
 * Hook to get dashboard data
 */
export function useDashboardData(): InvestorDashboardData {
  return useMemo(() => {
    return investorDashboardData as InvestorDashboardData;
  }, []);
}

/**
 * Hook to get portfolio data
 */
export function usePortfolioData(): PortfolioItem[] {
  return useMemo(() => {
    return portfolioData.portfolio as PortfolioItem[];
  }, []);
}
