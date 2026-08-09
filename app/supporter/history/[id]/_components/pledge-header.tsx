/**
 * Pledge Header Component
 * Shows transaction ID, project name, and key info
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { formatDate } from "@/utils/date";
import { useCurrency } from "@/hooks/use-currency";
import type { Transaction } from "../../_types/history.types";

interface PledgeHeaderProps {
  transaction: Transaction;
}

function getFundingTypeBadgeColor(): string {
  return "bg-green-500/10 text-green-600 border-green-500/20";
}

// Display-only translation keys for canonical data values. The underlying
// values are data and stay as-is.
const STATUS_KEYS: Record<string, string> = {
  Confirmed: "confirmed",
  Pending: "pending",
  Failed: "failed",
  Refunded: "refunded",
};

export function PledgeHeader({ transaction }: PledgeHeaderProps) {
  const t = useTranslations("supporterRewards");
  const { intlTag } = useDateFormat();
  const { format } = useCurrency();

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
          <h1 className="text-3xl md:text-4xl font-bold text-foreground underline decoration-2 underline-offset-4">
            {transaction.transactionId}
          </h1>
          <p className="text-lg text-muted mt-2">{transaction.projectName}</p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getFundingTypeBadgeColor()}`}
          >
            {t("history.fundingType.reward")}
          </span>
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border border-[var(--accent)] bg-[var(--accent)]/10 text-accent">
            {STATUS_KEYS[transaction.status]
              ? t(`history.status.${STATUS_KEYS[transaction.status]}`)
              : transaction.status}
          </span>
        </div>
      </div>

      {/* Key Pledge Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-border bg-background/50">
        <div>
          <div className="text-sm text-muted">
            {t("detail.header.pledgeAmount")}
          </div>
          <div className="text-xl font-semibold text-foreground mt-1">
            {format(transaction.amount)}
          </div>
        </div>
        <div>
          <div className="text-sm text-muted">{t("detail.header.date")}</div>
          <div className="text-xl font-semibold text-foreground mt-1">
            {formatDate(transaction.date, intlTag)}
          </div>
        </div>
        <div>
          <div className="text-sm text-muted">
            {t("detail.header.rewardTier")}
          </div>
          <div className="text-xl font-semibold text-foreground mt-1">
            {transaction.rewardTier || "—"}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
