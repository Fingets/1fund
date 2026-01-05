/**
 * Project Stats Cards Component
 * Displays key project statistics
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency, formatPercentage } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectStatsCardsProps {
  project: Project;
  progress: number;
}

export function ProjectStatsCards({
  project,
  progress,
}: ProjectStatsCardsProps) {
  const stats = [
    {
      label: "Funding Goal",
      value: formatCurrency(project.fundingGoal),
      delay: 0,
    },
    {
      label: "Funds Raised",
      value: formatCurrency(project.fundsRaised),
      delay: 0.1,
    },
    {
      label: "Equity Sold",
      value: formatPercentage(project.equitySold),
      delay: 0.2,
    },
    {
      label: "Progress",
      value: formatPercentage(progress),
      delay: 0.3,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: stat.delay }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">{stat.label}</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {stat.value}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
