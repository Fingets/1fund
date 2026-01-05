/**
 * Investors Summary Cards Component
 * Displays key metrics: total investors, total invested, total equity
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";

interface InvestorsSummaryCardsProps {
  totalInvestors: number;
  totalInvested: number;
  totalEquity: number;
}

export function InvestorsSummaryCards({
  totalInvestors,
  totalInvested,
  totalEquity,
}: InvestorsSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
          Total Investors
        </div>
        <div className="text-3xl font-bold text-[var(--foreground)]">
          {totalInvestors}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
          Total Invested
        </div>
        <div className="text-3xl font-bold text-[var(--foreground)]">
          {formatCurrency(totalInvested)}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
          Total Equity Owned
        </div>
        <div className="text-3xl font-bold text-[var(--foreground)]">
          {totalEquity.toFixed(2)}%
        </div>
      </motion.div>
    </div>
  );
}
