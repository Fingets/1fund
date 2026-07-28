/**
 * Project-related constants
 * Shared constants used across project pages
 */

export const PROJECT_FUNDING_TYPES = ["reward"] as const;

export type ProjectFundingType = (typeof PROJECT_FUNDING_TYPES)[number];

// Promoted to a global constant (also used by the landing category strip)
export {
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "@/constants/categories";

export const PROJECT_STATUSES = [
  "Active",
  "Funded",
  "Draft",
  "Submitted",
] as const;

// `titleKey` resolves under the "founderProjects.create.steps" namespace
export const CREATE_PROJECT_STEPS = [
  { number: 1, titleKey: "basicInformation" },
  { number: 2, titleKey: "media" },
  { number: 3, titleKey: "team" },
  { number: 4, titleKey: "fundingSetup" },
  { number: 5, titleKey: "milestones" },
  { number: 6, titleKey: "rewardTiers" },
] as const;
