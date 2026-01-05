/**
 * Analytics-specific type definitions
 * These types are local to the analytics feature and not shared across the app
 */

export interface FundingDataPoint {
  month: string;
  amount: number;
}

export interface EquityDistribution {
  project: string;
  equity: number;
}

export interface InvestorGrowthDataPoint {
  month: string;
  count: number;
}

export interface MilestoneCompletion {
  project: string;
  percentage: number;
}

export interface ProjectPerformance {
  projectId: string;
  projectName: string;
  fundingProgress: number;
  investorCount: number;
  averageInvestment: number;
  engagementScore: number;
}

export interface FounderAnalyticsData {
  fundingOverTime: FundingDataPoint[];
  equityDistribution: EquityDistribution[];
  investorsCountGrowth: InvestorGrowthDataPoint[];
  milestoneCompletion: MilestoneCompletion[];
  projectPerformance: ProjectPerformance[];
}
