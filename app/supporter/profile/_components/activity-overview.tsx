/**
 * Activity Overview Component
 * Displays activity statistics in cards
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { LoyaltyBadge } from "@/components/ui/loyalty-badge";
import type { ActivityOverview } from "../_types/profile.types";

interface ActivityOverviewProps {
  overview: ActivityOverview;
  delay?: number;
}

export function ActivityOverview({
  overview,
  delay = 0,
}: ActivityOverviewProps) {
  const t = useTranslations("supporterMisc.profile.activityOverview");

  const stats = [
    {
      label: t("campaignsSupported"),
      value: overview.campaignsSupported || 0,
      icon: "products",
    },
    {
      label: t("activeProjects"),
      value: overview.activeProjects || 0,
      icon: "activity",
    },
    {
      label: t("recentActivity"),
      value: overview.recentActivity || 0,
      icon: "clock",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">
        <h2 className="text-xl font-bold text-foreground">{t("title")}</h2>
        <LoyaltyBadge campaignsSupported={overview.campaignsSupported || 0} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-background border border-border"
          >
            <Icon name={stat.icon} size={24} className="text-accent mb-2" />
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted mt-1 text-center">{stat.label}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
