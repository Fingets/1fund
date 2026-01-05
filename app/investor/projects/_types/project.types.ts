/**
 * Investor Projects-specific type definitions
 * Shared across projects list and detail pages
 */

export interface Project {
  id: string;
  name: string;
  shortDescription: string;
  fundingGoal: number;
  equityForSale: number;
  progress: number;
  thumbnailURL: string;
  category: string;
  stage: string;
  founder: string;
}

export interface ProjectFilterState {
  industry: string;
  stage: string;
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
