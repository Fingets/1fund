/**
 * Funding Progress Chart Component
 * Displays funding progress over time
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Line } from "react-chartjs-2";
import {
  useLineChartOptions,
  CHART_COLORS,
} from "../../analytics/_hooks/use-chart-options";
import type { FundingProgressDataPoint } from "../_types/dashboard.types";

interface FundingProgressChartProps {
  data: FundingProgressDataPoint[];
  delay?: number;
}

export function FundingProgressChart({
  data,
  delay = 0,
}: FundingProgressChartProps) {
  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.month),
      datasets: [
        {
          label: "Funds Raised",
          data: data.map((item) => item.raised),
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
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-3">
        <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
          Funding Progress Overview
        </h3>
        <p className="text-xs text-[var(--muted)]">
          Track your total funding across all projects over time
        </p>
      </div>
      <div className="h-64">
        <Line data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
