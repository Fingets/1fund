/**
 * KPI Cards Component
 * Key performance indicator cards
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import { formatNumber } from "@/utils/format";
import { formatPercentage } from "@/utils/format";
import type { Financials, Metrics } from "../_types/startup.types";

interface KPICardsProps {
  financials: Financials;
  metrics: Metrics;
}

export function KPICards({ financials, metrics }: KPICardsProps) {
  const kpis = [
    {
      label: "Monthly Revenue",
      value: formatCurrency(financials.currentRevenue),
      change: `↑ ${formatPercentage(financials.monthlyGrowthRate, 1)} MoM`,
      changeColor: "text-green-600 dark:text-green-400",
      delay: 0,
    },
    {
      label: "Active Users",
      value: formatNumber(metrics.activeUsers),
      change: `+${formatNumber(metrics.newUsersThisMonth)} this month`,
      changeColor: "text-[var(--muted)]",
      delay: 0.1,
    },
    {
      label: "Retention Rate",
      value: formatPercentage(metrics.retentionRate),
      change: `Churn: ${formatPercentage(financials.churnRate, 1)}`,
      changeColor: "text-[var(--muted)]",
      delay: 0.2,
    },
    {
      label: "Runway",
      value: `${financials.runway} months`,
      change: `Burn: ${formatCurrency(financials.burnRate)}/mo`,
      changeColor: "text-[var(--muted)]",
      delay: 0.3,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {kpis.map((kpi) => (
        <motion.div
          key={kpi.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: kpi.delay }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="text-xs text-[var(--muted)] mb-1">{kpi.label}</div>
          <div className="text-xl font-bold text-[var(--foreground)]">
            {kpi.value}
          </div>
          <div className={`text-xs mt-1 ${kpi.changeColor}`}>{kpi.change}</div>
        </motion.div>
      ))}
    </div>
  );
}
