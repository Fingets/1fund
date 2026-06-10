/**
 * Pledge Header Component
 * Shows transaction ID, project name, and key info
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import type { Transaction } from "../../_types/history.types";

interface PledgeHeaderProps {
  transaction: Transaction;
}

function getFundingTypeBadgeColor(): string {
  return "bg-green-500/10 text-green-600 border-green-500/20";
}

function formatFundingType(): string {
  return "Reward";
}

export function PledgeHeader({ transaction }: PledgeHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {/* Transaction ID and Status */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] underline decoration-2 underline-offset-4">
            {transaction.transactionId}
          </h1>
          <p className="text-lg text-[var(--muted)] mt-2">
            {transaction.projectName}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getFundingTypeBadgeColor()}`}
          >
            {formatFundingType()}
          </span>
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
            {transaction.status}
          </span>
        </div>
      </div>

      {/* Key Pledge Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50">
        <div>
          <div className="text-sm text-[var(--muted)]">Pledge Amount</div>
          <div className="text-xl font-semibold text-[var(--foreground)] mt-1">
            {formatCurrency(transaction.amount)}
          </div>
        </div>
        <div>
          <div className="text-sm text-[var(--muted)]">Date</div>
          <div className="text-xl font-semibold text-[var(--foreground)] mt-1">
            {formatDate(transaction.date)}
          </div>
        </div>
        <div>
          <div className="text-sm text-[var(--muted)]">Reward Tier</div>
          <div className="text-xl font-semibold text-[var(--foreground)] mt-1">
            {transaction.rewardTier || "—"}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

