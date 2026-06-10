/**
 * Supporters Summary Cards Component
 * Displays key metrics: total supporters, total pledged, reward tiers claimed
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";

interface SupportersSummaryCardsProps {
  totalSupporters: number;
  totalPledged: number;
  tiersClaimed: number;
}

export function SupportersSummaryCards({
  totalSupporters,
  totalPledged,
  tiersClaimed,
}: SupportersSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
          Total Supporters
        </div>
        <div className="text-3xl font-bold text-[var(--foreground)]">
          {totalSupporters}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
          Total Pledged
        </div>
        <div className="text-3xl font-bold text-[var(--foreground)]">
          {formatCurrency(totalPledged)}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
          Reward Tiers Claimed
        </div>
        <div className="text-3xl font-bold text-[var(--foreground)]">
          {tiersClaimed}
        </div>
      </motion.div>
    </div>
  );
}
