/**
 * Supporters Growth Chart Component
 * Displays supporter count growth over time
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Line } from "react-chartjs-2";
import { useLineChartOptions, CHART_COLORS } from "../_hooks/use-chart-options";
import type { SupporterGrowthDataPoint } from "../_types/analytics.types";

interface SupportersGrowthChartProps {
  data: SupporterGrowthDataPoint[];
  delay?: number;
}

export function SupportersGrowthChart({
  data,
  delay = 0.2,
}: SupportersGrowthChartProps) {
  const t = useTranslations("founderDashboard.analytics.supportersGrowth");

  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.month),
      datasets: [
        {
          label: t("datasetLabel"),
          data: data.map((item) => item.count),
          borderColor: CHART_COLORS.supporters.line,
          backgroundColor: CHART_COLORS.supporters.fill,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: CHART_COLORS.supporters.point,
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          fill: true,
        },
      ],
    };
  }, [data, t]);

  const chartOptions = useLineChartOptions((value) =>
    t("tooltipValue", { count: value }),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-3">
        <h3 className="text-lg font-bold text-foreground mb-0.5">
          {t("title")}
        </h3>
        <p className="text-xs text-muted">{t("subtitle")}</p>
      </div>
      <div className="h-64">
        <Line data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
