/**
 * Project Stats Cards Component
 * Displays key project statistics
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import { formatPercentage } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectStatsCardsProps {
  project: Project;
}

export function ProjectStatsCards({ project }: ProjectStatsCardsProps) {
  const stats = [
    {
      label: "Funding Goal",
      value: formatCurrency(project.fundingGoal),
      delay: 0.1,
    },
    {
      label: "Equity Available",
      value: formatPercentage(project.equityForSale),
      delay: 0.15,
    },
    {
      label: "Progress",
      value: formatPercentage(project.progress),
      delay: 0.2,
    },
    {
      label: "Founder",
      value: project.founder,
      delay: 0.25,
      isText: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: stat.delay }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">{stat.label}</div>
          <div
            className={`font-bold text-[var(--foreground)] ${
              stat.isText ? "text-base" : "text-xl"
            }`}
          >
            {stat.value}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
