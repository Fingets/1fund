/**
 * Hook for CSV export functionality
 * Encapsulates CSV export logic for transactions
 */

import { useTranslations } from "next-intl";
import { exportToCSV } from "@/utils/csv";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import type { Transaction } from "../_types/history.types";

// Display-only translation keys for canonical data values. The underlying
// values are data and stay as-is.
const FUNDING_TYPE_KEYS: Record<string, string> = {
  reward: "reward",
  crowdfunding: "crowdfunding",
  "reward-based": "rewardBased",
};

const STATUS_KEYS: Record<string, string> = {
  Active: "active",
  Cancelled: "cancelled",
  Confirmed: "confirmed",
  Pending: "pending",
  Failed: "failed",
  Refunded: "refunded",
};

/**
 * Hook to export transactions to CSV
 */
export function useCSVExport() {
  const t = useTranslations("supporterRewards.history");

  const exportTransactions = (transactions: Transaction[]) => {
    const headers = [
      t("csv.transactionId"),
      t("csv.projectName"),
      t("csv.fundingType"),
      t("csv.date"),
      t("csv.amount"),
      t("csv.rewardTier"),
      t("csv.status"),
    ];

    const getRowData = (transaction: Transaction): string[] => {
      let pledgeDetails = "—";
      if (transaction.rewardTier) {
        pledgeDetails = transaction.rewardTier;
      }

      return [
        transaction.transactionId,
        transaction.projectName,
        FUNDING_TYPE_KEYS[transaction.fundingType]
          ? t(`fundingType.${FUNDING_TYPE_KEYS[transaction.fundingType]}`)
          : transaction.fundingType,
        formatDate(transaction.date),
        formatCurrency(transaction.amount),
        pledgeDetails,
        STATUS_KEYS[transaction.status]
          ? t(`status.${STATUS_KEYS[transaction.status]}`)
          : transaction.status,
      ];
    };

    exportToCSV(transactions, headers, getRowData, "reservation-history");
  };

  return { exportTransactions };
}
