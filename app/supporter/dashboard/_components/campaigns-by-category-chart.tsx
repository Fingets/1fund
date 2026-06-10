/**
 * Campaigns by Category Chart Component
 * Displays breakdown of campaign categories the supporter has backed
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Doughnut } from "react-chartjs-2";
import {
  useDoughnutChartOptions,
  CHART_COLORS,
} from "../../../founder/analytics/_hooks/use-chart-options";
import type { PledgeItem } from "../_types/dashboard.types";

interface CampaignsByCategoryChartProps {
  pledges: PledgeItem[];
  delay?: number;
}

export function CampaignsByCategoryChart({
  pledges,
  delay = 0.1,
}: CampaignsByCategoryChartProps) {
  const chartData = useMemo(() => {
    const counts = new Map<string, number>();
    pledges.forEach((item) => {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    });
    const entries = Array.from(counts.entries());
    return {
      labels: entries.map(([category]) => category),
      datasets: [
        {
          data: entries.map(([, count]) => count),
          backgroundColor: CHART_COLORS.pastel.slice(
            0,
            Math.max(1, entries.length),
          ),
          borderWidth: 0,
        },
      ],
    };
  }, [pledges]);

  const chartOptions = useDoughnutChartOptions();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-1 lg:row-span-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm flex flex-col"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
        Campaigns by Category
      </h3>
      <div className="flex items-center justify-center">
        <div className="h-44 w-44">
          <Doughnut data={chartData} options={chartOptions as any} />
        </div>
      </div>
    </motion.div>
  );
}
