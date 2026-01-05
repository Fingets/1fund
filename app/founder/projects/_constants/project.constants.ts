/**
 * Project-related constants
 * Shared constants used across project pages
 */

export const PROJECT_INDUSTRIES = [
  "Clean Energy",
  "Healthcare",
  "Social Impact",
  "Cybersecurity",
  "Fintech",
  "EdTech",
  "E-commerce",
  "Other",
] as const;

export const PROJECT_STAGES = [
  "Idea",
  "MVP",
  "Launch",
  "Pre-Seed",
  "Seed",
  "Series A",
] as const;

export const PROJECT_STATUSES = ["Active", "Funded", "Draft"] as const;

export const CREATE_PROJECT_STEPS = [
  { number: 1, title: "Basic Information" },
  { number: 2, title: "Media" },
  { number: 3, title: "Team" },
  { number: 4, title: "Funding Setup" },
  { number: 5, title: "Milestones" },
] as const;
