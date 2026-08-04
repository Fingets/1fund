/**
 * Dashboard-specific type definitions
 * These types are local to the dashboard feature and not shared across the app
 */

export interface DashboardSummary {
  totalProjects: number;
  totalFundsRaised: number;
  activeCampaigns: number;
  totalSupporters: number;
}

export interface DashboardAnalytics {
  totalProjectViews: number;
  totalSupporterViews: number;
  averageProjectViews: number;
  conversionRate: number;
  engagementRate: number;
  uniqueSupportersViewed: number;
}

export interface FundingProgressDataPoint {
  month: string;
  raised: number;
}

export interface RecentActivity {
  id: string;
  type: "support" | "message" | "milestone";
  title: string;
  description: string;
  timestamp: string;
  projectId: string;
  projectName: string;
}

/** A draft campaign (sent back by an admin) the founder should act on next. */
export interface NeedsAttentionCampaign {
  slug: string;
  name: string;
}

export interface FounderDashboardData {
  summary: DashboardSummary;
  analytics: DashboardAnalytics;
  fundingProgress: FundingProgressDataPoint[];
  recentActivity: RecentActivity[];
  needsAttention: NeedsAttentionCampaign[];
}
