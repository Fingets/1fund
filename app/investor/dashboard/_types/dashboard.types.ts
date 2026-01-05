/**
 * Investor Dashboard-specific type definitions
 * These types are local to the investor dashboard feature
 */

export interface DashboardSummary {
  totalInvested: number;
  activeInvestments: number;
  totalEquityOwned: number;
  projectsWatched: number;
}

export interface PortfolioGrowthDataPoint {
  month: string;
  value: number;
}

export interface ActiveInvestment {
  id: string;
  projectName: string;
  investedAmount: number;
  equityOwned: number;
  progress: number;
}

export interface InvestorDashboardData {
  summary: DashboardSummary;
  portfolioGrowth: PortfolioGrowthDataPoint[];
  activeInvestments: ActiveInvestment[];
}

export interface PortfolioItem {
  projectName: string;
  category: string;
  investedAmount: number;
  equityOwned: number;
  projectStatus: string;
}
