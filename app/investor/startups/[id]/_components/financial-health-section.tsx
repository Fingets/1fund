/**
 * Financial Health Section Component
 * Displays financial metrics and unit economics
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import type { Financials, Metrics } from "../_types/startup.types";

interface FinancialHealthSectionProps {
  financials: Financials;
  metrics: Metrics;
  delay?: number;
}

export function FinancialHealthSection({
  financials,
  metrics,
  delay = 0.2,
}: FinancialHealthSectionProps) {
  const ltvCacRatio = (financials.ltv / financials.cac).toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-[var(--foreground)] mb-4">
        Financial Health
      </h3>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-[var(--muted)]">
            Customer Acquisition Cost
          </span>
          <span className="font-semibold text-[var(--foreground)]">
            {formatCurrency(financials.cac)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-[var(--muted)]">Lifetime Value</span>
          <span className="font-semibold text-[var(--foreground)]">
            {formatCurrency(financials.ltv)}
          </span>
        </div>
        <div className="pt-2 border-t border-[var(--border)]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-[var(--muted)]">LTV:CAC Ratio</span>
            <span className="font-semibold text-green-600 dark:text-green-400">
              {ltvCacRatio}:1
            </span>
          </div>
          <div className="text-xs text-[var(--muted)]">
            Healthy ratio indicates strong unit economics
          </div>
        </div>
        <div className="flex justify-between items-center pt-2 border-t border-[var(--border)]">
          <span className="text-sm text-[var(--muted)]">
            Net Promoter Score
          </span>
          <span className="font-semibold text-[var(--foreground)]">
            {metrics.nps}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
