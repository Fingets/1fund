/**
 * Funding Over Time Chart Component
 * Displays funding progress over months
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Line } from "react-chartjs-2";
import { useLineChartOptions, CHART_COLORS } from "../_hooks/use-chart-options";
import type { FundingDataPoint } from "../_types/analytics.types";

interface FundingOverTimeChartProps {
  data: FundingDataPoint[];
  delay?: number;
}

export function FundingOverTimeChart({
  data,
  delay = 0,
}: FundingOverTimeChartProps) {
  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.month),
      datasets: [
        {
          label: "Funds Raised",
          data: data.map((item) => item.amount),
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
  }, [data]);

  const chartOptions = useLineChartOptions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-2 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-3">
        <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
          Funding Over Time
        </h3>
        <p className="text-xs text-[var(--muted)]">
          Track total funding raised across all projects
        </p>
      </div>
      <div className="h-64">
        <Line data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
