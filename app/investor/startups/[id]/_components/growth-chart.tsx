/**
 * Growth Chart Component
 * Dual-axis line chart showing users and revenue growth
 */

"use client";

import { motion } from "framer-motion";
import { Line } from "react-chartjs-2";
import { formatPercentage } from "@/utils/format";
import type { StartupGrowthData } from "../_types/startup.types";

interface GrowthChartProps {
  chartData: any;
  chartOptions: any;
  growthData: StartupGrowthData;
  delay?: number;
}

export function GrowthChart({
  chartData,
  chartOptions,
  growthData,
  delay = 0.4,
}: GrowthChartProps) {
  // Calculate growth percentages
  const first = growthData.monthlyGrowth[0];
  const last = growthData.monthlyGrowth[growthData.monthlyGrowth.length - 1];
  const userGrowth =
    first && last ? ((last.users / first.users - 1) * 100).toFixed(0) : "0";
  const revenueGrowth =
    first && last ? ((last.revenue / first.revenue - 1) * 100).toFixed(0) : "0";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
        Growth Trends
      </h3>
      <div className="h-64">
        <Line data={chartData} options={chartOptions} />
      </div>
      <div className="mt-4 pt-4 border-t border-[var(--border)] grid grid-cols-2 gap-4 text-sm">
        <div>
          <div className="text-[var(--muted)]">User Growth</div>
          <div className="font-semibold text-[var(--foreground)]">
            {formatPercentage(parseFloat(userGrowth))}
          </div>
        </div>
        <div>
          <div className="text-[var(--muted)]">Revenue Growth</div>
          <div className="font-semibold text-[var(--foreground)]">
            {formatPercentage(parseFloat(revenueGrowth))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
