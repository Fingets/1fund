/**
 * Project growth data type definitions
 */

export interface MonthlyGrowthDataPoint {
  month: string;
  users: number;
  revenue: number;
  customers: number;
}

export interface Financials {
  currentRevenue: number;
  monthlyGrowthRate: number;
  burnRate: number;
  runway: number;
  arr: number;
  cac: number;
  ltv: number;
  churnRate: number;
}

export interface Metrics {
  activeUsers: number;
  newUsersThisMonth: number;
  retentionRate: number;
  engagementRate: number;
  nps: number;
}

export interface Milestone {
  date: string;
  title: string;
  status: "completed" | "in-progress" | "pending";
}

export interface TeamMember {
  name: string;
  role: string;
  joined: string;
  experience: string;
  image?: string;
  description?: string;
  twitter?: string;
  linkedin?: string;
}

export interface Plan {
  quarter: string;
  goals: string[];
  budget: number;
}

export interface Risk {
  type: string;
  level: "Low" | "Medium" | "High";
  description: string;
}

export interface Market {
  size: string;
  growth: string;
  position: string;
  competitors: number;
}

export interface StartupGrowthData {
  monthlyGrowth: MonthlyGrowthDataPoint[];
  financials: Financials;
  metrics: Metrics;
  milestones: Milestone[];
  team: TeamMember[];
  plans: Plan[];
  risks: Risk[];
  market: Market;
  videoURL?: string;
}
