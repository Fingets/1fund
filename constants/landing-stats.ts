/**
 * Platform statistics shown on the landing page stats bar.
 * Single source of truth — update these when real data is available
 * (or swap for an API call later).
 */

export const PLATFORM_STATS = [
  { value: "50+", label: "campaigns funded" },
  { value: "250,000,000 UZS+", label: "raised for local ideas" },
  { value: "1,200+", label: "supporters" },
] as const;
