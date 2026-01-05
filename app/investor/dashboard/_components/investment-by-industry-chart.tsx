/**
 * Investment by Industry Chart Component
 * Displays investment amounts by industry category
 */

"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Bar } from "react-chartjs-2";
import { CHART_COLORS } from "../../../founder/analytics/_hooks/use-chart-options";
import type { ChartOptions } from "chart.js";
import type { PortfolioItem } from "../_types/dashboard.types";

interface InvestmentByIndustryChartProps {
  portfolio: PortfolioItem[];
  delay?: number;
}

export function InvestmentByIndustryChart({
  portfolio,
  delay = 0.2,
}: InvestmentByIndustryChartProps) {
  const chartData = useMemo(() => {
    const industryMap = portfolio.reduce(
      (acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + item.investedAmount;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      labels: Object.keys(industryMap),
      datasets: [
        {
          label: "Investment Amount",
          data: Object.values(industryMap),
          backgroundColor: CHART_COLORS.pastel.slice(
            0,
            Object.keys(industryMap).length,
          ),
          borderRadius: 6,
        },
      ],
    };
  }, [portfolio]);

  const chartOptions: ChartOptions<"bar"> = useMemo(() => {
    const fg =
      typeof window !== "undefined"
        ? getComputedStyle(document.documentElement)
            .getPropertyValue("--foreground")
            .trim() || "#000000"
        : "#000000";

    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context: any) {
              return `$${context.parsed.y.toLocaleString()}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: fg, font: { size: 11 } },
        },
        y: {
          grid: { color: `${fg}10` },
          ticks: {
            color: fg,
            font: { size: 11 },
            callback: function (value: any) {
              return `$${(value / 1000).toFixed(0)}k`;
            },
          },
        },
      },
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-2 lg:row-span-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-3">
        Investment by Industry
      </h3>
      <div className="h-44">
        <Bar data={chartData} options={chartOptions as any} />
      </div>
    </motion.div>
  );
}
