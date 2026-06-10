/**
 * Activity Overview Component
 * Displays activity statistics in cards
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import type { ActivityOverview } from "../_types/profile.types";

interface ActivityOverviewProps {
  overview: ActivityOverview;
  delay?: number;
}

export function ActivityOverview({
  overview,
  delay = 0,
}: ActivityOverviewProps) {
  const stats = [
    {
      label: "Campaigns Supported",
      value: overview.campaignsSupported || 0,
      icon: "products",
    },
    {
      label: "Active Projects",
      value: overview.activeProjects || 0,
      icon: "activity",
    },
    {
      label: "Recent Activity",
      value: overview.recentActivity || 0,
      icon: "clock",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Activity Overview
      </h2>
      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]"
          >
            <Icon
              name={stat.icon}
              size={24}
              className="text-[var(--accent)] mb-2"
            />
            <p className="text-2xl font-bold text-[var(--foreground)]">
              {stat.value}
            </p>
            <p className="text-xs text-[var(--muted)] mt-1 text-center">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}




