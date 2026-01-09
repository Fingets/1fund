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
  const getStats = () => {
    if (project.fundingType === "equity") {
      // Calculate minimum investment: funding goal divided by 30 (max 30 investors)
      const minimumInvestment = project.fundingGoal / 30;
      
      return [
        {
          label: "Funding Goal",
          value: formatCurrency(project.fundingGoal),
          delay: 0.1,
        },
        {
          label: "Equity Available",
          value: formatPercentage(project.equityForSale || 0),
          delay: 0.15,
        },
        {
          label: "Minimum Investment",
          value: formatCurrency(minimumInvestment),
          delay: 0.2,
        },
        {
          label: "Founder",
          value: project.founder,
          delay: 0.25,
          isText: true,
        },
      ];
    } else if (project.fundingType === "crowdfunding") {
      return [
        {
          label: "Funding Goal",
          value: formatCurrency(project.fundingGoal),
          delay: 0.1,
        },
        {
          label: "Backers",
          value: project.backersCount?.toLocaleString() || "0",
          delay: 0.15,
        },
        {
          label: "Minimum Investment",
          value: formatCurrency(project.minimumContribution || 0),
          delay: 0.2,
        },
        {
          label: "Founder",
          value: project.founder,
          delay: 0.25,
          isText: true,
        },
      ];
    } else {
      // reward-based
      return [
        {
          label: "Funding Goal",
          value: formatCurrency(project.fundingGoal),
          delay: 0.1,
        },
        {
          label: "Backers",
          value: project.backersCount?.toLocaleString() || "0",
          delay: 0.15,
        },
        {
          label: "Minimum Investment",
          value: formatCurrency(project.minimumContribution || 0),
          delay: 0.2,
        },
        {
          label: "Founder",
          value: project.founder,
          delay: 0.25,
          isText: true,
        },
      ];
    }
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
