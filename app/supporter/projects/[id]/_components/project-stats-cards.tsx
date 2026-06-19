/**
 * Project Stats Cards Component
 * Displays key project statistics
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useCurrency } from "@/hooks/use-currency";
import { daysLeftUntil } from "@/utils/format";
import type { Project } from "../../_types/project.types";

interface ProjectStatsCardsProps {
  project: Project;
}

export function ProjectStatsCards({ project }: ProjectStatsCardsProps) {
  const t = useTranslations("supporterProjectDetail.stats");
  const { format } = useCurrency();
  // Captured once on mount so render stays pure (react-hooks/purity)
  const [now] = useState(() => Date.now());
  const daysLeft = daysLeftUntil(project.campaignEndDate, now);

  const getStats = () => {
    return [
      {
        label: t("fundingGoal"),
        value: format(project.fundingGoal),
        delay: 0.1,
      },
      {
        label: t("raised"),
        value: format(project.fundsRaised),
        delay: 0.15,
      },
      {
        label: t("supporters"),
        value: (project.backersCount ?? 0).toLocaleString(),
        delay: 0.2,
      },
      {
        label: t("daysLeft"),
        value: daysLeft.toLocaleString(),
        delay: 0.25,
      },
      {
        label: t("creator"),
        value: project.founder,
        delay: 0.3,
        isText: true,
      },
    ];
  };

  const stats = getStats();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: stat.delay }}
          className="rounded-xl border border-border bg-[var(--surface)] p-4 shadow-sm"
        >
          <div className="text-xs text-muted mb-1">{stat.label}</div>
          <div
            className={`font-bold text-foreground ${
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
