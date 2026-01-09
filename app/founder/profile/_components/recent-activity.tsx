/**
 * Recent Activity Component
 * Displays a list of recent activities
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatTimeAgo } from "@/utils/time";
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

export function RecentActivity({
  activities,
  delay = 0,
}: RecentActivityProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Recent Activity
      </h2>
      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-sm text-[var(--muted)] text-center py-8">
            No recent activity
          </p>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 pb-4 border-b border-[var(--border)] last:border-0 last:pb-0"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent)]/10 flex items-center justify-center">
                <Icon
                  name={getActivityIcon(activity.type)}
                  size={16}
                  className="text-[var(--accent)]"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[var(--foreground)]">
                  {activity.title}
                </p>
                <p className="text-xs text-[var(--muted)] mt-1">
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

