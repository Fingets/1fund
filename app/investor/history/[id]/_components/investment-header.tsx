/**
 * Investment Header Component
 * Shows transaction ID, project name, and key info
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import { formatPercentage } from "@/utils/format";
import type { Transaction } from "../../_types/history.types";

interface InvestmentHeaderProps {
  transaction: Transaction;
}

function getFundingTypeBadgeColor(fundingType: string): string {
  switch (fundingType) {
    case "equity":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    case "crowdfunding":
      return "bg-purple-500/10 text-purple-500 border-purple-500/20";
    case "reward-based":
      return "bg-green-500/10 text-green-500 border-green-500/20";
    default:
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
  }
}

function formatFundingType(fundingType: string): string {
  switch (fundingType) {
    case "equity":
      return "Equity";
    case "crowdfunding":
      return "Crowdfunding";
    case "reward-based":
      return "Reward-Based";
    default:
      return fundingType;
  }
}

export function InvestmentHeader({ transaction }: InvestmentHeaderProps) {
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
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getFundingTypeBadgeColor(
              transaction.fundingType,
            )}`}
          >
            {formatFundingType(transaction.fundingType)}
          </span>
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
            {transaction.status}
          </span>
        </div>
      </div>

      {/* Key Investment Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/50">
        <div>
          <div className="text-sm text-[var(--muted)]">Investment Amount</div>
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
          <div className="text-sm text-[var(--muted)]">Investment Details</div>
          <div className="text-xl font-semibold text-[var(--foreground)] mt-1">
            {transaction.fundingType === "equity" && transaction.equityPercent
              ? `${formatPercentage(transaction.equityPercent)} Equity`
              : transaction.rewardTier || "—"}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

