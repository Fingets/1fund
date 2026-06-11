/**
 * Campaign Performance Score (6.4)
 *
 * A transparent 0–100 score summarising how an *ended* campaign did, blended
 * from four factors the founder data can support. The reference targets are
 * mock heuristics (documented inline) — the real version would calibrate them
 * against platform benchmarks. Each factor is 0–100; the total is their
 * weighted average over the *applicable* factors (a factor with no data, e.g.
 * reward sell-through for a campaign with no limited tiers, is dropped and the
 * remaining weights are renormalised).
 */

import type { Project, RewardTier } from "../../_types/project.types";

/** Backers that count as a "full marks" turnout (mock benchmark). */
const BACKER_TARGET = 200;
/** Updates that count as full communication marks (Creator Agreement ≈ monthly). */
const UPDATE_TARGET = 3;

export type PerformanceFactorKey =
  | "funding"
  | "backers"
  | "updates"
  | "rewards";

export interface PerformanceFactor {
  key: PerformanceFactorKey;
  /** 0–100 */
  score: number;
  /** relative weight within the applicable set */
  weight: number;
}

export interface PerformanceScore {
  /** 0–100 weighted total */
  total: number;
  /** "excellent" | "good" | "fair" | "needsWork" — for a translated label */
  grade: "excellent" | "good" | "fair" | "needsWork";
  factors: PerformanceFactor[];
}

const clampScore = (value: number): number =>
  Math.max(0, Math.min(100, Math.round(value)));

/** Average sell-through across the campaign's limited tiers, or null if none. */
function rewardSellThrough(tiers: RewardTier[] | undefined): number | null {
  const limited = (tiers ?? []).filter(
    (tier) => tier.quantityLimit != null && tier.quantityLimit > 0,
  );
  if (limited.length === 0) return null;
  const total = limited.reduce((sum, tier) => {
    const limit = tier.quantityLimit as number;
    const claimed = limit - (tier.slotsLeft ?? limit);
    return sum + claimed / limit;
  }, 0);
  return clampScore((total / limited.length) * 100);
}

function gradeFor(total: number): PerformanceScore["grade"] {
  if (total >= 85) return "excellent";
  if (total >= 70) return "good";
  if (total >= 50) return "fair";
  return "needsWork";
}

export function computePerformanceScore(
  project: Project,
  updatesCount: number,
): PerformanceScore {
  const fundingPct =
    project.fundingGoal > 0
      ? (project.fundsRaised / project.fundingGoal) * 100
      : 0;

  const factors: PerformanceFactor[] = [
    { key: "funding", score: clampScore(fundingPct), weight: 0.45 },
    {
      key: "backers",
      score: clampScore(((project.backersCount ?? 0) / BACKER_TARGET) * 100),
      weight: 0.2,
    },
    {
      key: "updates",
      score: clampScore((updatesCount / UPDATE_TARGET) * 100),
      weight: 0.15,
    },
  ];

  const sellThrough = rewardSellThrough(project.rewardTiers);
  if (sellThrough !== null) {
    factors.push({ key: "rewards", score: sellThrough, weight: 0.2 });
  }

  const weightSum = factors.reduce((sum, f) => sum + f.weight, 0);
  const total = clampScore(
    factors.reduce((sum, f) => sum + f.score * f.weight, 0) / weightSum,
  );

  return { total, grade: gradeFor(total), factors };
}
