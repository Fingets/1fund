/**
 * Project-specific type definitions
 * These types are shared across project-related pages (list, detail, create)
 */

export interface Project {
  id: string;
  name: string;
  description: string;
  industry: string;
  stage: string;
  fundingGoal: number;
  fundsRaised: number;
  equityForSale: number;
  equitySold: number;
  equityRemaining: number;
  status: string;
  images: string[];
  fullDescription?: string;
  team?: TeamMember[];
  milestones?: Milestone[];
  // Analytics and campaign info
  investorCount?: number;
  minimumInvestmentAmount?: number;
  campaignEndDate?: string;
  equityRange?: {
    min: number;
    max: number;
  };
  mission?: string;
  vision?: string;
  problem?: string;
  solution?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  description: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  deadline: string;
  completion?: number;
}

export interface CreateProjectFormData {
  // Basic Information
  name: string;
  industry: string;
  stage: string;
  shortDescription: string;
  fullDescription: string;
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
}
