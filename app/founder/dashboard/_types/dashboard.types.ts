/**
 * Dashboard-specific type definitions
 * These types are local to the dashboard feature and not shared across the app
 */

export interface DashboardSummary {
  totalProjects: number;
  totalFundsRaised: number;
  totalEquitySold: number;
  activeInvestors: number;
}

export interface DashboardAnalytics {
  totalProjectViews: number;
  totalInvestorViews: number;
  averageProjectViews: number;
  conversionRate: number;
  engagementRate: number;
  uniqueInvestorsViewed: number;
}

export interface FundingProgressDataPoint {
  month: string;
  raised: number;
}

export interface RecentActivity {
  id: string;
  type: "investment" | "message" | "milestone";
  title: string;
  description: string;
  timestamp: string;
  projectId: string;
  projectName: string;
}

export interface FounderDashboardData {
  summary: DashboardSummary;
  analytics: DashboardAnalytics;
  fundingProgress: FundingProgressDataPoint[];
  recentActivity: RecentActivity[];
}
