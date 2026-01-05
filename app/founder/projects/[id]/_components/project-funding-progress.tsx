/**
 * Project Funding Progress Component
 * Displays funding progress bar and details
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import { formatPercentage } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectFundingProgressProps {
  project: Project;
  progress: number;
  delay?: number;
}

export function ProjectFundingProgress({
  project,
  progress,
  delay = 0.4,
}: ProjectFundingProgressProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-[var(--foreground)]">
            Funding Progress
          </h3>
          <span className="text-sm font-semibold text-[var(--foreground)]">
            {formatPercentage(progress)}
          </span>
        </div>
        <div className="h-3 bg-[var(--border)] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8 }}
            className="h-full bg-[var(--accent)]"
          />
        </div>
      </div>
      <div className="flex items-center justify-between text-sm text-[var(--muted)]">
        <span>{formatCurrency(project.fundsRaised)} raised</span>
        <span>{formatCurrency(project.fundingGoal)} goal</span>
      </div>
    </motion.div>
  );
}
