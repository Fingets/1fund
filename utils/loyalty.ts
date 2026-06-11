/**
 * Supporter loyalty tiers (6.6)
 *
 * Earned by how many campaigns a supporter has backed:
 *   3+  → Community Supporter
 *   10+ → Champion Supporter
 * Below the first threshold there is no badge yet.
 */

export const LOYALTY_THRESHOLDS = {
  community: 3,
  champion: 10,
} as const;

export type LoyaltyTier = "community" | "champion";

/** The highest tier earned, or null if the supporter hasn't reached the first. */
export function loyaltyTier(campaignsSupported: number): LoyaltyTier | null {
  if (campaignsSupported >= LOYALTY_THRESHOLDS.champion) return "champion";
  if (campaignsSupported >= LOYALTY_THRESHOLDS.community) return "community";
  return null;
}
