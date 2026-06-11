/**
 * Support Activity Chart Component
 * Displays campaigns supported over time
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Line } from "react-chartjs-2";
import {
  useLineChartOptions,
  CHART_COLORS,
} from "../../../founder/analytics/_hooks/use-chart-options";
import type { SupportActivityDataPoint } from "../_types/dashboard.types";

interface SupportActivityChartProps {
  data: SupportActivityDataPoint[];
  delay?: number;
}

export function SupportActivityChart({
  data,
  delay = 0,
}: SupportActivityChartProps) {
  const t = useTranslations("supporterDashboard.supportActivity");

  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.month),
      datasets: [
        {
          label: t("datasetLabel"),
          data: data.map((item) => item.count),
          borderColor: CHART_COLORS.funding.line,
          backgroundColor: CHART_COLORS.funding.fill,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: CHART_COLORS.funding.point,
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
      className="lg:col-span-2 lg:row-span-1 rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-lg font-bold text-foreground mb-3">{t("title")}</h3>
      <div className="h-56">
        <Line data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
