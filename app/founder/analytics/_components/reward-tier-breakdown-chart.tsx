/**
 * Reward Tier Breakdown Chart Component
 * Displays which reward tiers are most popular
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Doughnut } from "react-chartjs-2";
import {
  useDoughnutChartOptions,
  CHART_COLORS,
} from "../_hooks/use-chart-options";
import type { RewardTierBreakdown } from "../_types/analytics.types";

interface RewardTierBreakdownChartProps {
  data: RewardTierBreakdown[];
  delay?: number;
}

export function RewardTierBreakdownChart({
  data,
  delay = 0.1,
}: RewardTierBreakdownChartProps) {
  const t = useTranslations("founderDashboard.analytics.rewardTierBreakdown");

  const chartData = useMemo(() => {
    return {
      labels: data.map((item) => item.tier),
      datasets: [
        {
          data: data.map((item) => item.count),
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
      className="rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm flex flex-col"
    >
      <h3 className="text-lg font-bold text-foreground mb-3">{t("title")}</h3>
      <div className="flex items-center justify-center flex-1">
        <div className="h-56 w-56">
          <Doughnut data={chartData} options={chartOptions as any} />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div
            key={item.tier}
            className="flex items-center justify-between text-sm"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: CHART_COLORS.pastel[index],
                }}
              />
              <span className="text-muted">{item.tier}</span>
            </div>
            <span className="font-semibold text-foreground">{item.count}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
