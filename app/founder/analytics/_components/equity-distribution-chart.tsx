/**
 * Equity Distribution Chart Component
 * Displays equity split across projects
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Doughnut } from "react-chartjs-2";
import {
  useDoughnutChartOptions,
  CHART_COLORS,
} from "../_hooks/use-chart-options";
import type { EquityDistribution } from "../_types/analytics.types";

interface EquityDistributionChartProps {
  data: EquityDistribution[];
  delay?: number;
}

export function EquityDistributionChart({
  data,
  delay = 0.1,
}: EquityDistributionChartProps) {
  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.project),
      datasets: [
        {
          data: data.map((item) => item.equity),
          backgroundColor: CHART_COLORS.pastel.slice(0, data.length),
          borderWidth: 0,
        },
      ],
    };
  }, [data]);

  const chartOptions = useDoughnutChartOptions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm flex flex-col"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
        Equity Distribution
      </h3>
      <div className="flex items-center justify-center flex-1">
        <div className="h-56 w-56">
          <Doughnut data={chartData} options={chartOptions as any} />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div
            key={item.project}
            className="flex items-center justify-between text-sm"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: CHART_COLORS.pastel[index],
                }}
              />
              <span className="text-[var(--muted)]">{item.project}</span>
            </div>
            <span className="font-semibold text-[var(--foreground)]">
              {item.equity}%
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
