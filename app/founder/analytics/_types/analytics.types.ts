/**
 * Analytics-specific type definitions
 * These types are local to the analytics feature and not shared across the app
 */

export interface FundingDataPoint {
  month: string;
  amount: number;
}

export interface RewardTierBreakdown {
  tier: string;
  count: number;
}

export interface SupporterGrowthDataPoint {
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
  supporterCount: number;
  averagePledge: number;
  engagementScore: number;
}

export interface FounderAnalyticsData {
  fundingOverTime: FundingDataPoint[];
  rewardTierBreakdown: RewardTierBreakdown[];
  supportersCountGrowth: SupporterGrowthDataPoint[];
  milestoneCompletion: MilestoneCompletion[];
  projectPerformance: ProjectPerformance[];
}
