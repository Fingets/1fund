/**
 * Project-related constants
 * Shared constants used across project pages
 */

export const PROJECT_FUNDING_TYPES = ["reward"] as const;

export type ProjectFundingType = (typeof PROJECT_FUNDING_TYPES)[number];

// Promoted to a global constant (also used by the landing category strip)
export { PROJECT_CATEGORIES, type ProjectCategory } from "@/constants/categories";

export const PROJECT_STATUSES = [
  "Active",
  "Funded",
  "Draft",
  "Submitted",
] as const;

export const CREATE_PROJECT_STEPS = [
  { number: 1, title: "Basic Information" },
  { number: 2, title: "Media" },
  { number: 3, title: "Team" },
  { number: 4, title: "Funding Setup" },
  { number: 5, title: "Milestones" },
  { number: 6, title: "Reward Tiers" },
] as const;
