/**
 * Hook for fetching transaction details
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import historyData from "@/mock/investmentHistory.json";
import type { Transaction } from "../../_types/history.types";

/**
 * Hook to get transaction details by ID
 */
export function useTransactionDetails(transactionId: string): Transaction | null {
  return useMemo(() => {
    const transaction = historyData.transactions.find(
      (t) => t.transactionId === transactionId,
    );
    return (transaction as Transaction) || null;
  }, [transactionId]);
}

