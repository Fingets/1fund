/**
 * Campaign Performance Score Card (6.4)
 * Shown on the founder project detail once a campaign has ended: an overall
 * 0–100 score with a grade and a per-factor breakdown. Scores are a mock
 * heuristic (see _utils/performance-score.ts).
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { Project } from "../../_types/project.types";
import {
  computePerformanceScore,
  type PerformanceFactorKey,
} from "../_utils/performance-score";

const GRADE_STYLES: Record<string, string> = {
  excellent: "border-emerald-200 bg-emerald-50 text-emerald-700",
  good: "border-sky-200 bg-sky-50 text-sky-700",
  fair: "border-amber-200 bg-amber-50 text-amber-700",
  needsWork: "border-red-200 bg-red-50 text-red-700",
};

const FACTOR_ORDER: PerformanceFactorKey[] = [
  "funding",
  "backers",
  "updates",
  "rewards",
];

interface PerformanceScoreCardProps {
  project: Project;
  updatesCount: number;
}

export function PerformanceScoreCard({
  project,
  updatesCount,
}: PerformanceScoreCardProps) {
  const t = useTranslations("founderProjectDetail.performance");

  // Ended campaigns only (matches the payout tracker's gate)
  if (
    !project.campaignEndDate ||
    new Date(project.campaignEndDate) > new Date()
  ) {
    return null;
  }

  const { total, grade, factors } = computePerformanceScore(
    project,
    updatesCount,
  );
  const factorByKey = new Map(factors.map((f) => [f.key, f]));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            {t("title")}
          </h3>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-3xl font-bold text-foreground leading-none">
              {total}
              <span className="text-base font-medium text-muted">/100</span>
            </div>
          </div>
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-full border ${GRADE_STYLES[grade]}`}
          >
            {t(`grades.${grade}`)}
          </span>
        </div>
      </div>

      <ul className="space-y-4">
        {FACTOR_ORDER.map((key) => {
          const factor = factorByKey.get(key);
          if (!factor) return null;
          return (
            <li key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground font-medium">
                  {t(`factors.${key}`)}
                </span>
                <span className="text-muted">{factor.score}</span>
              </div>
              <div className="h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-all"
                  style={{ width: `${factor.score}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}
