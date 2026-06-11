/**
 * Platform statistics shown on the landing page stats bar.
 * Single source of truth — update these when real data is available
 * (or swap for an API call later).
 *
 * `labelKey` resolves under the `landing.stats` translation namespace
 * (see messages/en/landing.json).
 */

export const PLATFORM_STATS = [
  { value: "50+", labelKey: "campaignsFunded" },
  { value: "250,000,000 UZS+", labelKey: "raisedForLocalIdeas" },
  { value: "1,200+", labelKey: "supporters" },
] as const;
