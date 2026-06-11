/**
 * Recent Activity Component
 * Displays a list of recent activities/updates
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { useTimeAgo } from "@/hooks/use-time-ago";
import { getActivityIcon } from "../_hooks/use-activity-helpers";
import type { RecentActivity } from "../_types/dashboard.types";

interface RecentActivityProps {
  activities: RecentActivity[];
  delay?: number;
}

export function RecentActivitySection({
  activities,
  delay = 0.1,
}: RecentActivityProps) {
  const t = useTranslations("founderDashboard.dashboard.recentActivity");
  const timeAgo = useTimeAgo();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-foreground mb-0.5">
            {t("title")}
          </h3>
          <p className="text-xs text-muted">{t("subtitle")}</p>
        </div>
        <Link
          href="/founder/notifications"
          className="text-sm text-accent hover:underline"
        >
          {t("viewAll")}
        </Link>
      </div>
      <div className="space-y-3">
        {activities.map((activity) => (
          <motion.div
            key={activity.id}
            whileHover={{ scale: 1.01, x: 4 }}
            className="flex items-start gap-4 p-4 rounded-2xl border border-border bg-background/50 hover:bg-background transition-colors"
          >
            <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-[var(--foreground)]/5 flex items-center justify-center">
              <Icon
                name={getActivityIcon(activity.type)}
                size={20}
                className="text-foreground"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h4 className="font-semibold text-foreground">
                  {activity.title}
                </h4>
                <span className="text-xs text-muted whitespace-nowrap">
                  {timeAgo(activity.timestamp)}
                </span>
              </div>
              <p className="text-sm text-muted mb-2">{activity.description}</p>
              <Link
                href={`/founder/projects/${activity.projectId}`}
                className="text-xs text-accent hover:underline inline-flex items-center gap-1"
              >
                {t("viewProject", { projectName: activity.projectName })}
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
