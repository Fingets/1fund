/**
 * Analytics Section Component
 * Displays general analytics metrics for projects
 */

"use client";

import { motion } from "framer-motion";
import { Icon } from "@/utils/icon-mapping";
import { formatPercentage } from "@/utils/format";
import type { DashboardAnalytics } from "../_types/dashboard.types";

interface AnalyticsSectionProps {
  analytics: DashboardAnalytics;
  delay?: number;
}

export function AnalyticsSection({
  analytics,
  delay = 0.2,
}: AnalyticsSectionProps) {
  const metrics = [
    {
      icon: "eye",
      label: "Total Project Views",
      value: analytics.totalProjectViews.toLocaleString(),
      description: "Total times your projects were viewed",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      icon: "users",
      label: "Supporter Views",
      value: analytics.totalSupporterViews.toLocaleString(),
      description: "Total views by supporters",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      icon: "dashboard",
      label: "Unique Supporters",
      value: analytics.uniqueSupportersViewed.toString(),
      description: "Unique supporters who viewed your campaigns",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      icon: "activity",
      label: "Average Views per Project",
      value: analytics.averageProjectViews.toLocaleString(),
      description: "Average views across all projects",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      icon: "billing",
      label: "Conversion Rate",
      value: formatPercentage(analytics.conversionRate),
      description: "Supporters who viewed vs pledged",
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
    },
    {
      icon: "message",
      label: "Engagement Rate",
      value: formatPercentage(analytics.engagementRate),
      description: "Overall engagement with your projects",
      color: "text-pink-600",
      bgColor: "bg-pink-100",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="space-y-4"
    >
      <div>
        <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
          Project Analytics
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Track how supporters discover and engage with your campaigns
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + index * 0.05 }}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-1">
                  {metric.label}
                </div>
                <div className="text-2xl font-bold text-[var(--foreground)] mb-1">
                  {metric.value}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  {metric.description}
                </div>
              </div>
              <div
                className={`h-10 w-10 rounded-lg ${metric.bgColor} flex items-center justify-center flex-shrink-0`}
              >
                <Icon name={metric.icon} size={20} className={metric.color} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
