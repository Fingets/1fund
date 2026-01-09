/**
 * Project-related constants
 * Shared constants used across project pages
 */

export const PROJECT_FUNDING_TYPES = [
  "equity",
  "crowdfunding",
  "reward-based",
] as const;

export type ProjectFundingType = (typeof PROJECT_FUNDING_TYPES)[number];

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
  { number: 6, title: "Company Documents" },
] as const;
