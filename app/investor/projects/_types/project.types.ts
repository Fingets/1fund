/**
 * Investor Projects-specific type definitions
 * Shared across projects list and detail pages
 */

export interface Project {
  id: string;
  name: string;
  shortDescription: string;
  fundingGoal: number;
  fundsRaised: number;
  progress: number;
  thumbnailURL: string;
  fundingType: "equity" | "crowdfunding" | "reward-based";
  tags?: string[];
  founder: string;
  // Equity-specific fields
  equityForSale?: number;
  equitySold?: number;
  equityRemaining?: number;
  // Crowdfunding & Reward-based fields
  backersCount?: number;
  minimumContribution?: number;
  // Reward-based specific fields
  rewardsAvailable?: number;
  campaignEndDate?: string;
}

export interface ProjectFilterState {
  fundingType: string;
  fundingGoalMin: string;
  fundingGoalMax: string;
  equityAvailable: string;
}

export interface ProjectDetails {
  problem: string;
  solution: string;
  market: string;
  traction: string;
  team: string;
  milestones: string[];
}

export type InvestmentStatus = "pending" | "processing" | "confirmed" | null;
