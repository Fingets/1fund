/**
 * Portfolio Metrics Component
 * Displays key portfolio statistics
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency, formatPercentage } from "@/utils/format";
import type { PortfolioMetrics } from "../_hooks/use-portfolio-metrics";

interface PortfolioMetricsProps {
  metrics: PortfolioMetrics;
  delay?: number;
}

export function PortfolioMetricsCard({
  metrics,
  delay = 0.3,
}: PortfolioMetricsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-2 lg:row-span-1 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
        Portfolio Metrics
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-[var(--muted)] mb-1.5">
            Portfolio Value
          </div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {formatCurrency(metrics.totalPortfolioValue)}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--muted)] mb-1.5">Avg. Equity</div>
          <div className="text-2xl font-bold text-[var(--foreground)]">
            {formatPercentage(metrics.averageEquity, 1)}
          </div>
        </div>
        <div className="pt-3 border-t border-[var(--border)] col-span-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[var(--muted)]">Completed</span>
            <span className="text-lg font-semibold text-green-600">
              {metrics.completedInvestments}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--muted)]">In Progress</span>
            <span className="text-lg font-semibold text-[var(--foreground)]">
              {metrics.inProgressInvestments}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
