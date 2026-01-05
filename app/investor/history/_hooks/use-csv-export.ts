/**
 * Hook for CSV export functionality
 * Encapsulates CSV export logic for transactions
 */

import { exportToCSV } from "@/utils/csv";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import type { Transaction } from "../_types/history.types";

/**
 * Hook to export transactions to CSV
 */
export function useCSVExport() {
  const exportTransactions = (transactions: Transaction[]) => {
    const headers = [
      "Transaction ID",
      "Project Name",
      "Date",
      "Amount",
      "Equity %",
      "Status",
    ];

    const getRowData = (transaction: Transaction): string[] => [
      transaction.transactionId,
      transaction.projectName,
      formatDate(transaction.date),
      formatCurrency(transaction.amount),
      `${transaction.equityPercent}%`,
      transaction.status,
    ];

    exportToCSV(transactions, headers, getRowData, "investment-history");
  };

  return { exportTransactions };
}
