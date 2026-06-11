/**
 * Recent Activity Component
 * Displays a list of recent activities
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { useTimeAgo } from "@/hooks/use-time-ago";
import type { ActivityItem } from "../_types/profile.types";

interface RecentActivityProps {
  activities: ActivityItem[];
  delay?: number;
}

const getActivityIcon = (type: ActivityItem["type"]) => {
  switch (type) {
    case "download":
      return "download";
    case "wishlist":
      return "heart";
    case "update":
      return "edit";
    case "upload":
      return "plus";
    case "feedback":
      return "message";
    case "testing":
      return "check";
    case "presentation":
      return "file";
    default:
      return "activity";
  }
};

export function RecentActivity({ activities, delay = 0 }: RecentActivityProps) {
  const t = useTranslations("founderMisc.profile.recentActivity");
  const timeAgo = useTimeAgo();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">{t("title")}</h2>
      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-sm text-muted text-center py-8">{t("empty")}</p>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent)]/10 flex items-center justify-center">
                <Icon
                  name={getActivityIcon(activity.type)}
                  size={16}
                  className="text-accent"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground">{activity.title}</p>
                <p className="text-xs text-muted mt-1">
                  {timeAgo(activity.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
