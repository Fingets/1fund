/**
 * Project Funding Progress Component
 * Progress bar for funding status
 */

"use client";

import { motion } from "framer-motion";
import { formatPercentage } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectFundingProgressProps {
  project: Project;
  delay?: number;
}

export function ProjectFundingProgress({
  project,
  delay = 0.3,
}: ProjectFundingProgressProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex justify-between text-sm mb-3">
        <span className="text-[var(--muted)]">Funding Progress</span>
        <span className="font-semibold text-[var(--foreground)]">
          {formatPercentage(project.progress)}
        </span>
      </div>
      <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-all"
          style={{ width: `${project.progress}%` }}
        />
      </div>
    </motion.div>
  );
}
