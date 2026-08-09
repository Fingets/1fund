/**
 * Project Milestones Component
 * Displays project milestones
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { formatDate } from "@/utils/date";
import type { Milestone } from "../../_types/project.types";

interface ProjectMilestonesProps {
  milestones: Milestone[];
  delay?: number;
}

export function ProjectMilestones({
  milestones,
  delay = 0.7,
}: ProjectMilestonesProps) {
  const t = useTranslations("founderProjectDetail.milestones");
  const { intlTag } = useDateFormat();
  if (!milestones || milestones.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-foreground mb-4">{t("title")}</h3>
      <div className="space-y-4">
        {milestones.map((milestone) => (
          <div
            key={milestone.id}
            className="p-4 rounded-xl border border-border bg-background/50"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="font-semibold text-foreground">
                {milestone.title}
              </div>
              {milestone.completion !== undefined && (
                <div className="text-sm text-muted">
                  {t("complete", { percent: milestone.completion })}
                </div>
              )}
            </div>
            <p className="text-sm text-muted mb-2">{milestone.description}</p>
            {milestone.completion !== undefined && (
              <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{ width: `${milestone.completion}%` }}
                />
              </div>
            )}
            {milestone.deadline && (
              <div className="text-xs text-muted mt-2">
                {t("deadline", {
                  date: formatDate(milestone.deadline, intlTag),
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
