/**
 * Support Activity Chart Component
 * Displays campaigns supported over time
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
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
  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.month),
      datasets: [
        {
          label: "Campaigns Supported",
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
  }, [data]);

  const chartOptions = useLineChartOptions(
    (value) => `${value} campaigns`,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-2 lg:row-span-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
        My Support Activity
      </h3>
      <div className="h-56">
        <Line data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
