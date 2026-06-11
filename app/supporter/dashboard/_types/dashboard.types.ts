/**
 * Supporter Dashboard-specific type definitions
 * These types are local to the supporter dashboard feature
 */

export interface DashboardSummary {
  totalPledged: number;
  campaignsSupported: number;
  rewardsPending: number;
  campaignsSaved: number;
}

export interface SupportActivityDataPoint {
  month: string;
  count: number;
}

export interface CategoryBreakdownItem {
  category: string;
  count: number;
}

export interface SupportedCampaign {
  id: string;
  projectName: string;
  pledgeAmount: number;
  rewardTier: string;
  progress: number;
}

export interface SupporterDashboardData {
  summary: DashboardSummary;
  supportActivity: SupportActivityDataPoint[];
  campaignsByCategory: CategoryBreakdownItem[];
  supportedCampaigns: SupportedCampaign[];
}

export interface CampaignUpdateFeedItem {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface PledgeItem {
  id: string;
  projectName: string;
  pledgeAmount: number;
  rewardTier: string;
  projectStatus: string;
  progress: number;
  category: string;
  pledgeDate: string;
}
