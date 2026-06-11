/**
 * Project Stats Cards Component
 * Displays key project statistics
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { formatCurrency } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectStatsCardsProps {
  project: Project;
}

export function ProjectStatsCards({ project }: ProjectStatsCardsProps) {
  const t = useTranslations("founderProjectDetail.stats");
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
    return [
      {
        key: "fundingGoal",
        label: t("fundingGoal"),
        value: formatCurrency(project.fundingGoal),
        delay: 0,
      },
      {
        key: "totalSupporters",
        label: t("totalSupporters"),
        value: project.backersCount?.toLocaleString() || "0",
        delay: 0.1,
      },
      {
        key: "rewardTiersClaimed",
        label: t("rewardTiersClaimed"),
        value: `${project.rewardTiersClaimed ?? 0}/${project.rewardsAvailable ?? 0}`,
        delay: 0.2,
      },
      {
        key: "daysLeft",
        label: t("daysLeft"),
        value: t("daysValue", { count: daysLeft }),
        delay: 0.3,
      },
    ];
  };

  const stats = getStats();

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <motion.div
          key={stat.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: stat.delay }}
          className="rounded-xl border border-border bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-muted mb-1">{stat.label}</div>
          <div className="text-xl font-bold text-foreground">{stat.value}</div>
        </motion.div>
      ))}
    </div>
  );
}
