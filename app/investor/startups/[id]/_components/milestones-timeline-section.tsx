/**
 * Milestones Timeline Section Component
 * Displays project milestones with timeline
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatDate } from "@/utils/date";
import type { Milestone } from "../_types/startup.types";

interface MilestonesTimelineSectionProps {
  milestones: Milestone[];
  delay?: number;
}

export function MilestonesTimelineSection({
  milestones,
  delay = 0.5,
}: MilestonesTimelineSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-6">
        Milestones & Progress
      </h3>
      <div className="space-y-4">
        {milestones.map((milestone, index) => (
          <div key={index} className="flex items-start gap-4">
            <div className="flex flex-col items-center pt-1">
              <div
                className={`w-3 h-3 rounded-full ${
                  milestone.status === "completed"
                    ? "bg-[var(--accent)]"
                    : milestone.status === "in-progress"
                      ? "bg-yellow-500"
                      : "bg-[var(--border)]"
                }`}
              />
              {index < milestones.length - 1 && (
                <div
                  className={`w-0.5 h-12 ${
                    milestone.status === "completed"
                      ? "bg-[var(--accent)]"
                      : "bg-[var(--border)]"
                  }`}
                />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="text-sm font-semibold text-[var(--foreground)]">
                  {milestone.title}
                </div>
                {milestone.status === "completed" && (
                  <Icon
                    name="check"
                    size={16}
                    className="text-[var(--accent)]"
                  />
                )}
                {milestone.status === "in-progress" && (
                  <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-600 dark:text-yellow-400">
                    In Progress
                  </span>
                )}
              </div>
              <div className="text-xs text-[var(--muted)]">
                {formatDate(milestone.date)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
