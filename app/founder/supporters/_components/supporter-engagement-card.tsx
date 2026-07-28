/**
 * Supporter Engagement Card (6.5)
 * An aggregate 0–100 read on how engaged the founder's whole supporter base
 * is (loyalty, high-value tier adoption, pledge depth), with a grade and a
 * per-factor breakdown. Reflects all supporters, independent of the project
 * filter. Scores are a mock heuristic (see _utils/engagement-score.ts).
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { Supporter } from "../_types/supporters.types";
import {
  computeEngagementScore,
  type EngagementFactorKey,
} from "../_utils/engagement-score";

const GRADE_STYLES: Record<string, string> = {
  excellent: "border-emerald-200 bg-emerald-50 text-emerald-700",
  good: "border-sky-200 bg-sky-50 text-sky-700",
  fair: "border-amber-200 bg-amber-50 text-amber-700",
  needsWork: "border-red-200 bg-red-50 text-red-700",
};

const FACTOR_ORDER: EngagementFactorKey[] = ["loyalty", "highValue", "depth"];

interface SupporterEngagementCardProps {
  supporters: Supporter[];
}

export function SupporterEngagementCard({
  supporters,
}: SupporterEngagementCardProps) {
  const t = useTranslations("founderDashboard.supporters.engagement");
  const result = computeEngagementScore(supporters);
  if (!result) return null;

  const { total, grade, factors, uniqueSupporters, repeatBackers } = result;
  const factorByKey = new Map(factors.map((f) => [f.key, f]));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
        <div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            {t("title")}
          </h3>
          <p className="text-sm text-muted">
            {t("repeatSummary", {
              repeat: repeatBackers,
              total: uniqueSupporters,
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-3xl font-bold text-foreground leading-none">
            {total}
            <span className="text-base font-medium text-muted">/100</span>
          </div>
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-full border ${GRADE_STYLES[grade]}`}
          >
            {t(`grades.${grade}`)}
          </span>
        </div>
      </div>

      <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
