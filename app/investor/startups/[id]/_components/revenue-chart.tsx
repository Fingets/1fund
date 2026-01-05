/**
 * Revenue Chart Component
 * Bar chart showing monthly revenue
 */

"use client";

import { formatCurrency } from "@/utils/format";
import { motion } from "framer-motion";
import { Bar } from "react-chartjs-2";

interface RevenueChartProps {
  chartData: any;
  chartOptions: any;
  arr: number;
  delay?: number;
}

export function RevenueChart({
  chartData,
  chartOptions,
  arr,
  delay = 0.4,
}: RevenueChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
        Monthly Revenue
      </h3>
      <div className="h-64">
        <Bar data={chartData} options={chartOptions} />
      </div>
      <div className="mt-4 pt-4 border-t border-[var(--border)]">
        <div className="text-sm">
          <span className="text-[var(--muted)]">Annual Run Rate (ARR): </span>
          <span className="font-semibold text-[var(--foreground)]">
            {formatCurrency(arr)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
