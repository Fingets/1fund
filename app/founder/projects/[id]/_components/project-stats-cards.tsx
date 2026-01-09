/**
 * Project Stats Cards Component
 * Displays key project statistics
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { formatCurrency, formatPercentage } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectStatsCardsProps {
  project: Project;
}

export function ProjectStatsCards({ project }: ProjectStatsCardsProps) {
  // Calculate minimum investment amount (funding goal divided by max 30 investors)
  const minimumInvestmentAmount = project.fundingGoal / 30;

  // Calculate days left until campaign ends
  const daysLeft = useMemo(() => {
    let campaignEndDate = project.campaignEndDate;
    if (!campaignEndDate) {
      // Default to 90 days from now if no end date provided
      const defaultEndDate = new Date();
      defaultEndDate.setDate(defaultEndDate.getDate() + 90);
      campaignEndDate = defaultEndDate.toISOString();
    }

    const endDate = new Date(campaignEndDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays > 0 ? diffDays : 0;
  }, [project.campaignEndDate]);

  const getStats = () => {
    if (project.fundingType === "equity") {
      return [
        {
          label: "Funding Goal",
          value: formatCurrency(project.fundingGoal),
          delay: 0,
        },
        {
          label: "Equity Sold",
          value: formatPercentage(project.equitySold || 0),
          delay: 0.1,
        },
        {
          label: "Equity Remaining",
          value: formatPercentage(project.equityRemaining || 0),
          delay: 0.2,
        },
        {
          label: "Days Left",
          value: `${daysLeft} days`,
          delay: 0.3,
        },
      ];
    } else if (project.fundingType === "crowdfunding") {
      return [
        {
          label: "Funding Goal",
          value: formatCurrency(project.fundingGoal),
          delay: 0,
        },
        {
          label: "Backers",
          value: project.backersCount?.toLocaleString() || "0",
          delay: 0.1,
        },
        {
          label: "Min Contribution",
          value: formatCurrency(project.minimumContribution || 0),
          delay: 0.2,
        },
        {
          label: "Days Left",
          value: `${daysLeft} days`,
          delay: 0.3,
        },
      ];
    } else {
      // reward-based
      return [
        {
          label: "Funding Goal",
          value: formatCurrency(project.fundingGoal),
          delay: 0,
        },
        {
          label: "Backers",
          value: project.backersCount?.toLocaleString() || "0",
          delay: 0.1,
        },
        {
          label: "Rewards Available",
          value: project.rewardsAvailable?.toLocaleString() || "0",
          delay: 0.2,
        },
        {
          label: "Days Left",
          value: `${daysLeft} days`,
          delay: 0.3,
        },
      ];
    }
  };

  const stats = getStats();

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
