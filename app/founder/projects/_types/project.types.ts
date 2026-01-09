/**
 * Project-specific type definitions
 * These types are shared across project-related pages (list, detail, create)
 */

export interface Project {
  id: string;
  name: string;
  description: string;
  fundingType: "equity" | "crowdfunding" | "reward-based";
  fundingGoal: number;
  fundsRaised: number;
  images: string[];
  tags?: string[];
  fullDescription?: string;
  team?: TeamMember[];
  milestones?: Milestone[];
  documents?: CompanyDocument[];
  // Campaign info
  campaignEndDate?: string;
  // Equity-specific fields
  equityForSale?: number;
  equitySold?: number;
  equityRemaining?: number;
  equityRange?: {
    min: number;
    max: number;
  };
  // Crowdfunding & Reward-based fields
  backersCount?: number;
  minimumContribution?: number;
  // Reward-based specific fields
  rewardsAvailable?: number;
  // Analytics
  investorCount?: number;
  minimumInvestmentAmount?: number;
  mission?: string;
  vision?: string;
  problem?: string;
  solution?: string;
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

export interface CompanyDocument {
  id: string;
  name: string;
  file: File | string; // File object or URL string
  type: string; // e.g., "registration", "license", "tax", etc.
  uploadedAt?: string;
}

export interface CreateProjectFormData {
  // Basic Information
  name: string;
  fundingType: string;
  shortDescription: string;
  fullDescription: string;
  tags: string[];
  // Media
  videoURL: string;
  images: string[];
  // Team
  team: TeamMember[];
  // Funding Setup
  fundingGoal: string;
  equityForSale: string;
  pricePerPercent: string;
  // Auto-calculated valuation (mock)
  valuation: number;
  // Company Documents
  documents: CompanyDocument[];
}
