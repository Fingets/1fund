/**
 * Supporter Projects-specific type definitions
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
  fundingType: "reward";
  tags?: string[];
  category?: string;
  founder: string;
  // Reward-based fields
  backersCount?: number;
  minimumContribution?: number;
  rewardsAvailable?: number;
  rewardPreview?: string;
  /**
   * Total slots remaining across the campaign's limited reward tiers
   * (sum of founder tier slotsLeft; 0 = all limited tiers sold out;
   * undefined = the campaign has no limited tiers)
   */
  rewardSlotsLeft?: number;
  campaignEndDate?: string;
}

export interface ProjectFilterState {
  category: string;
  fundingGoalMin: string;
  fundingGoalMax: string;
  status: string;
}

export interface ProjectDetails {
  problem: string;
  solution: string;
  market: string;
  traction: string;
  team: string;
  milestones: string[];
}

export type PledgeStatus = "pending" | "processing" | null;
