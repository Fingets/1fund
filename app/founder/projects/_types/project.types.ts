/**
 * Project-specific type definitions
 * These types are shared across project-related pages (list, detail, create)
 */

export interface Project {
  id: string;
  name: string;
  description: string;
  fundingType: "reward";
  fundingGoal: number;
  fundsRaised: number;
  images: string[];
  /** Promo video (campaigns.video_url) shown on the project card */
  videoURL?: string;
  category?: string;
  tags?: string[];
  fullDescription?: string;
  team?: TeamMember[];
  milestones?: Milestone[];
  updates?: CampaignUpdate[];
  // Campaign info
  campaignEndDate?: string;
  // Reward-based fields
  rewardTiers?: RewardTier[];
  backersCount?: number;
  minimumContribution?: number;
  rewardsAvailable?: number;
  rewardTiersClaimed?: number;
  rewardPreview?: string;
  mission?: string;
  vision?: string;
  problem?: string;
  solution?: string;
  /**
   * Stored lifecycle status (campaigns.status). Display state stays derived
   * (active/successful/ended) — this is only consulted for the pre-live
   * states the review gate introduced (submitted/draft/cancelled).
   */
  storedStatus?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  description: string;
  image?: string;
  twitter?: string;
  linkedin?: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  deadline: string;
  completion?: number;
}

/** Progress update posted by the creator (Creator Agreement mandates at least monthly) */
export interface CampaignUpdate {
  id: string;
  title: string;
  body: string;
  createdAt: string; // ISO date-time
}

export interface RewardTier {
  id: string;
  name: string;
  amountUZS: number;
  description: string;
  estimatedDelivery: string; // ISO date string; displayed as month + year
  quantityLimit?: number; // undefined = unlimited
  slotsLeft?: number;
  /** Founder-flagged "most popular" tier (≤1 per campaign); drives the badge */
  isPopular?: boolean;
  /** Private Telegram group/channel invite link shown to backers of this tier */
  telegramLink?: string;
}

/** String-typed tier fields while being edited in the create wizard form */
export interface RewardTierDraft {
  name: string;
  amountUZS: string;
  description: string;
  estimatedDelivery: string;
  quantityLimit: string;
  isPopular: boolean;
  telegramLink: string;
}

export interface CreateProjectFormData {
  // Basic Information
  name: string;
  fundingType: string;
  shortDescription: string;
  fullDescription: string;
  /** Honest risks/challenges note («Риски и сложности»); optional */
  risks: string;
  tags: string[];
  // Media
  videoURL: string;
  images: string[];
  // Team
  team: TeamMember[];
  // Funding Setup
  fundingGoal: string;
  campaignDeadline: string;
  category: string;
  // Reward Tiers
  rewardTiers: RewardTier[];
}
