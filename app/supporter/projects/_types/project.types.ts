/**
 * Supporter Projects-specific type definitions
 * Shared across projects list and detail pages
 */

import type { RewardTier } from "@/app/founder/projects/_types/project.types";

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
  /** Campaign DB uuid — used for pledge writes / tier-scoped reads */
  campaignId?: string;
  /** Owner passed MyID identity verification (drives the creator badge) */
  creatorVerified?: boolean;
  /** Product photo gallery (campaigns.image_urls); thumbnailURL is the primary */
  imageURLs?: string[];
  /** Promo video (campaigns.video_url) for the hero media */
  videoURL?: string;
  // Reward-based fields
  /** Full reward tiers for the reward-selection section */
  rewardTiers?: RewardTier[];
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

/** How the supporter intends to pay. Presentational until real rails land (E3). */
export type PaymentMethod = "payme" | "card";
