/**
 * Recent Activity Component
 * Displays a list of recent activities
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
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

  /**
   * Locale-aware replacement for utils/time's formatTimeAgo — same
   * thresholds, but messages come from the founderMisc catalog (ICU plurals).
   */
  const formatTimeAgo = (timestamp: string): string => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);

    if (diffInSeconds < 60) return t("timeAgo.justNow");
    if (diffInSeconds < 3600)
      return t("timeAgo.minutes", { count: Math.floor(diffInSeconds / 60) });
    if (diffInSeconds < 86400)
      return t("timeAgo.hours", { count: Math.floor(diffInSeconds / 3600) });

    const days = Math.floor(diffInSeconds / 86400);
    if (days < 7) return t("timeAgo.days", { count: days });

    const weeks = Math.floor(days / 7);
    if (weeks < 4) return t("timeAgo.weeks", { count: weeks });

    const months = Math.floor(days / 30);
    if (months < 12) return t("timeAgo.months", { count: months });

    return t("timeAgo.years", { count: Math.floor(days / 365) });
  };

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
                  {formatTimeAgo(activity.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
