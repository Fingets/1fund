/**
 * Landing stats bar definition — WHICH live metrics are shown and in what
 * order. The values themselves are no longer hardcoded: they are fetched
 * server-side from Supabase in `app/_data/landing.ts` (live campaign count,
 * registered supporters, total reserved supporter interest) and passed to
 * `components/landing/stats-bar.tsx` as props.
 *
 * `labelKey` resolves under the `landing.stats` translation namespace
 * (see messages/en/landing.json).
 */

export type LandingStats = {
  /** Campaigns currently live (status = 'active'). */
  liveProjects: number;
  /** Registered supporter accounts. */
  supporters: number;
  /** Total active reserved supporter interest, in UZS (no money collected). */
  reservedInterest: number;
};

export const LANDING_STAT_DEFS = [
  { key: "liveProjects", labelKey: "projectsLive", format: "number" },
  { key: "supporters", labelKey: "supporters", format: "number" },
  { key: "reservedInterest", labelKey: "reservedInterest", format: "currency" },
] as const satisfies ReadonlyArray<{
  key: keyof LandingStats;
  labelKey: string;
  format: "number" | "currency";
}>;
