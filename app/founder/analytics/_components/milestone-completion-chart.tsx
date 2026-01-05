/**
 * Milestone Completion Chart Component
 * Displays milestone progress by project
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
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
  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.project),
      datasets: [
        {
          label: "Completion %",
          data: data.map((item) => item.percentage),
          backgroundColor: CHART_COLORS.pastel.slice(0, data.length),
          borderRadius: 6,
        },
      ],
    };
  }, [data]);

  const chartOptions = useBarChartOptions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-2 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-3">
        <h3 className="text-lg font-bold text-[var(--foreground)] mb-0.5">
          Milestone Completion by Project
        </h3>
        <p className="text-xs text-[var(--muted)]">
          Overall milestone progress percentage
        </p>
      </div>
      <div className="h-64">
        <Bar data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
