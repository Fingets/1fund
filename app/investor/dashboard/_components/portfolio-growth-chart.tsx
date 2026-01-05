/**
 * Portfolio Growth Chart Component
 * Displays portfolio value over time
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Line } from "react-chartjs-2";
import {
  useLineChartOptions,
  CHART_COLORS,
} from "../../../founder/analytics/_hooks/use-chart-options";
import type { PortfolioGrowthDataPoint } from "../_types/dashboard.types";

interface PortfolioGrowthChartProps {
  data: PortfolioGrowthDataPoint[];
  delay?: number;
}

export function PortfolioGrowthChart({
  data,
  delay = 0,
}: PortfolioGrowthChartProps) {
  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.month),
      datasets: [
        {
          label: "Portfolio Value",
          data: data.map((item) => item.value),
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
      className="lg:col-span-3 lg:row-span-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-3">
        <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
          Portfolio Growth
        </h3>
        <p className="text-xs text-[var(--muted)]">
          Track your investment performance over time
        </p>
      </div>
      <div className="h-56">
        <Line data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
