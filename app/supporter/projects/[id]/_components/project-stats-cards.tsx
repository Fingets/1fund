/**
 * Project Stats Cards Component
 * Displays key project statistics
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectStatsCardsProps {
  project: Project;
}

export function ProjectStatsCards({ project }: ProjectStatsCardsProps) {
  const getStats = () => {
    return [
      {
        label: "Funding Goal",
        value: formatCurrency(project.fundingGoal),
        delay: 0.1,
      },
      {
        label: "Reward Tiers Available",
        value: project.rewardsAvailable?.toLocaleString() || "0",
        delay: 0.15,
      },
      {
        label: "Starting from",
        value: formatCurrency(project.minimumContribution || 0),
        delay: 0.2,
      },
      {
        label: "Creator",
        value: project.founder,
        delay: 0.25,
        isText: true,
      },
    ];
  };

  const stats = getStats();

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
