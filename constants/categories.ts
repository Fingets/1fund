/**
 * Canonical campaign categories (per the product doc).
 * Single source of truth — used by the create-campaign wizard and the
 * landing category strip; mock data category values are a subset of these.
 */

export const PROJECT_CATEGORIES = [
  "Tech",
  "Food & Drink",
  "Fashion",
  "Education",
  "Social Impact",
  "Creative",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
