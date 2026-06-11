/**
 * Milestone Completion Chart Component
 * Displays milestone progress by project
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Bar } from "react-chartjs-2";
import { useBarChartOptions, CHART_COLORS } from "../_hooks/use-chart-options";
import type { MilestoneCompletion } from "../_types/analytics.types";

interface MilestoneCompletionChartProps {
  data: MilestoneCompletion[];
  delay?: number;
}

export function MilestoneCompletionChart({
  data,
  delay = 0.3,
}: MilestoneCompletionChartProps) {
  const t = useTranslations("founderDashboard.analytics.milestoneCompletion");

  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.project),
      datasets: [
        {
          label: t("datasetLabel"),
          data: data.map((item) => item.percentage),
          backgroundColor: CHART_COLORS.pastel.slice(0, data.length),
          borderRadius: 6,
        },
      ],
    };
  }, [data, t]);

  const chartOptions = useBarChartOptions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-2 rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-3">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("title")}
        </h3>
        <p className="text-xs text-muted">{t("subtitle")}</p>
      </div>
      <div className="h-64">
        <Bar data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
