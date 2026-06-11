/**
 * Supporter Engagement Score (6.5)
 *
 * A transparent 0–100 read on how engaged a founder's whole supporter base is,
 * blended from three signals the pledge data supports: loyalty (repeat
 * backers), high-value tier adoption, and average pledge depth. Supporters are
 * de-duplicated by email (the mock's supporterId is not stable across
 * campaigns). Benchmarks are documented mock heuristics.
 */

import type { Supporter } from "../_types/supporters.types";

/** Repeat-backer rate that earns full loyalty marks (mock benchmark). */
const REPEAT_BENCHMARK = 0.2;
/** Share of high-value pledges that earns full marks (mock benchmark). */
const HIGH_VALUE_BENCHMARK = 0.3;
/** A pledge at/above this fraction of the largest pledge counts as high-value. */
const HIGH_VALUE_THRESHOLD = 0.75;

export type EngagementFactorKey = "loyalty" | "highValue" | "depth";

export interface EngagementFactor {
  key: EngagementFactorKey;
  /** 0–100 */
  score: number;
  weight: number;
}

export interface EngagementScore {
  total: number;
  grade: "excellent" | "good" | "fair" | "needsWork";
  factors: EngagementFactor[];
  uniqueSupporters: number;
  repeatBackers: number;
}

const clampScore = (value: number): number =>
  Math.max(0, Math.min(100, Math.round(value)));

function gradeFor(total: number): EngagementScore["grade"] {
  if (total >= 85) return "excellent";
  if (total >= 70) return "good";
  if (total >= 50) return "fair";
  return "needsWork";
}

export function computeEngagementScore(
  supporters: Supporter[],
): EngagementScore | null {
  if (supporters.length === 0) return null;

  // Unique people, keyed by email; count how many campaigns each backed.
  const pledgesByEmail = new Map<string, number>();
  for (const s of supporters) {
    const key = s.supporterEmail.toLowerCase();
    pledgesByEmail.set(key, (pledgesByEmail.get(key) ?? 0) + 1);
  }
  const uniqueSupporters = pledgesByEmail.size;
  const repeatBackers = Array.from(pledgesByEmail.values()).filter(
    (count) => count > 1,
  ).length;

  const repeatRate = repeatBackers / uniqueSupporters;

  const amounts = supporters.map((s) => s.pledgeAmount);
  const maxPledge = Math.max(...amounts);
  const avgPledge =
    amounts.reduce((sum, a) => sum + a, 0) / amounts.length;
  const highValueShare =
    maxPledge > 0
      ? amounts.filter((a) => a >= maxPledge * HIGH_VALUE_THRESHOLD).length /
        amounts.length
      : 0;

  const factors: EngagementFactor[] = [
    {
      key: "loyalty",
      score: clampScore((repeatRate / REPEAT_BENCHMARK) * 100),
      weight: 0.4,
    },
    {
      key: "highValue",
      score: clampScore((highValueShare / HIGH_VALUE_BENCHMARK) * 100),
      weight: 0.3,
    },
    {
      key: "depth",
      score: maxPledge > 0 ? clampScore((avgPledge / maxPledge) * 100) : 0,
      weight: 0.3,
    },
  ];

  const total = clampScore(
    factors.reduce((sum, f) => sum + f.score * f.weight, 0),
  );

  return {
    total,
    grade: gradeFor(total),
    factors,
    uniqueSupporters,
    repeatBackers,
  };
}
