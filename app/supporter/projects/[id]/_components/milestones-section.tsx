/**
 * Milestones & Progress Component
 * Displays project milestones timeline
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { Icon } from "@/utils/icon-mapping";
import type { Milestone } from "../_types/project-growth.types";

interface MilestonesSectionProps {
  milestones: Milestone[];
  delay?: number;
}

export function MilestonesSection({
  milestones,
  delay = 0.4,
}: MilestonesSectionProps) {
  const t = useTranslations("supporterProjectDetail.milestones");
  const { intlTag } = useDateFormat();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-foreground mb-4">{t("title")}</h3>
      <div className="space-y-3">
        {milestones.map((milestone, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="flex flex-col items-center pt-0.5">
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  milestone.status === "completed"
                    ? "bg-[var(--accent)]"
                    : milestone.status === "in-progress"
                      ? "bg-yellow-500"
                      : "bg-[var(--border)]"
                }`}
              />
              {index < milestones.length - 1 && (
                <div
                  className={`w-0.5 h-8 ${
                    milestone.status === "completed"
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--border)]"
                  }`}
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <div className="text-xs font-semibold text-foreground truncate">
                  {milestone.title}
                </div>
                {milestone.status === "completed" && (
                  <Icon
                    name="check"
                    size={12}
                    className="text-accent flex-shrink-0"
                  />
                )}
                {milestone.status === "in-progress" && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-600 flex-shrink-0">
                    {t("inProgress")}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted">
                {new Date(milestone.date).toLocaleDateString(intlTag, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
