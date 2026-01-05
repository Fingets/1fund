/**
 * Equity Distribution Chart Component
 * Displays equity distribution across top 5 investments
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Doughnut } from "react-chartjs-2";
import {
  useDoughnutChartOptions,
  CHART_COLORS,
} from "../../../founder/analytics/_hooks/use-chart-options";
import type { PortfolioItem } from "../_types/dashboard.types";

interface EquityDistributionChartProps {
  portfolio: PortfolioItem[];
  delay?: number;
}

export function EquityDistributionChart({
  portfolio,
  delay = 0.1,
}: EquityDistributionChartProps) {
  const chartData = useMemo(() => {
    return {
      labels: portfolio.slice(0, 5).map((item) => item.projectName),
      datasets: [
        {
          data: portfolio.slice(0, 5).map((item) => item.equityOwned),
          backgroundColor: CHART_COLORS.pastel.slice(
            0,
            Math.min(5, portfolio.length),
          ),
          borderWidth: 0,
        },
      ],
    };
  }, [portfolio]);

  const chartOptions = useDoughnutChartOptions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-1 lg:row-span-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm flex flex-col"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
        Equity Distribution
      </h3>
      <div className="flex items-center justify-center">
        <div className="h-44 w-44">
          <Doughnut data={chartData} options={chartOptions as any} />
        </div>
      </div>
    </motion.div>
  );
}
