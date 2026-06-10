/**
 * Hook for CSV export functionality
 * Encapsulates CSV export logic for transactions
 */

import { exportToCSV } from "@/utils/csv";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import type { Transaction } from "../_types/history.types";

/**
 * Formats funding type display name
 */
function formatFundingType(fundingType: string): string {
  switch (fundingType) {
    case "reward":
      return "Reward";
    case "crowdfunding":
      return "Crowdfunding";
    case "reward-based":
      return "Reward-Based";
    default:
      return fundingType;
  }
}

/**
 * Hook to export transactions to CSV
 */
export function useCSVExport() {
  const exportTransactions = (transactions: Transaction[]) => {
    const headers = [
      "Transaction ID",
      "Project Name",
      "Funding Type",
      "Date",
      "Amount",
      "Reward Tier",
      "Status",
    ];

    const getRowData = (transaction: Transaction): string[] => {
      let pledgeDetails = "—";
      if (transaction.rewardTier) {
        pledgeDetails = transaction.rewardTier;
      }

      return [
        transaction.transactionId,
        transaction.projectName,
        formatFundingType(transaction.fundingType),
        formatDate(transaction.date),
        formatCurrency(transaction.amount),
        pledgeDetails,
        transaction.status,
      ];
    };

    exportToCSV(transactions, headers, getRowData, "pledge-history");
  };

  return { exportTransactions };
}
