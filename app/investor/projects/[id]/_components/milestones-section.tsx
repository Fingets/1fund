/**
 * Milestones & Progress Component
 * Renders the project's real milestones (DB-backed) as a timeline.
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import type { InvestorMilestone } from "@/lib/db/projects";

interface MilestonesSectionProps {
  milestones: InvestorMilestone[];
  delay?: number;
}

export function MilestonesSection({
  milestones,
  delay = 0.4,
}: MilestonesSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-base font-bold text-[var(--foreground)] mb-4">
        Milestones & Progress
      </h3>
      <div className="space-y-3">
        {milestones.map((milestone, index) => (
          <div key={milestone.id} className="flex items-start gap-3">
            <div className="flex flex-col items-center pt-0.5">
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  milestone.status === "completed"
                    ? "bg-[var(--accent)]"
                    : milestone.status === "in_progress"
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
                <div className="text-xs font-semibold text-[var(--foreground)] truncate">
                  {milestone.title}
                </div>
                {milestone.status === "completed" && (
                  <Icon
                    name="check"
                    size={12}
                    className="text-[var(--accent)] flex-shrink-0"
                  />
                )}
                {milestone.status === "in_progress" && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-600 flex-shrink-0">
                    In Progress
                  </span>
                )}
              </div>
              {milestone.deadline && (
                <div className="text-xs text-[var(--muted)]">
                  {new Date(milestone.deadline).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
