/**
 * Analytics Section Component
 * Displays general analytics metrics for projects
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("founderDashboard.dashboard.analyticsSection");

  const metrics = [
    {
      icon: "eye",
      label: t("metrics.totalProjectViews.label"),
      value: analytics.totalProjectViews.toLocaleString(),
      description: t("metrics.totalProjectViews.description"),
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      icon: "users",
      label: t("metrics.supporterViews.label"),
      value: analytics.totalSupporterViews.toLocaleString(),
      description: t("metrics.supporterViews.description"),
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      icon: "dashboard",
      label: t("metrics.uniqueSupporters.label"),
      value: analytics.uniqueSupportersViewed.toString(),
      description: t("metrics.uniqueSupporters.description"),
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      icon: "activity",
      label: t("metrics.averageViewsPerProject.label"),
      value: analytics.averageProjectViews.toLocaleString(),
      description: t("metrics.averageViewsPerProject.description"),
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      icon: "billing",
      label: t("metrics.conversionRate.label"),
      value: formatPercentage(analytics.conversionRate),
      description: t("metrics.conversionRate.description"),
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
    },
    {
      icon: "message",
      label: t("metrics.engagementRate.label"),
      value: formatPercentage(analytics.engagementRate),
      description: t("metrics.engagementRate.description"),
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
        <h2 className="text-xl font-bold text-foreground mb-1">{t("title")}</h2>
        <p className="text-sm text-muted">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + index * 0.05 }}
            className="rounded-xl border border-border bg-[var(--surface)] p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="text-xs font-medium text-muted uppercase tracking-wide mb-1">
                  {metric.label}
                </div>
                <div className="text-2xl font-bold text-foreground mb-1">
                  {metric.value}
                </div>
                <div className="text-xs text-muted">{metric.description}</div>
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
