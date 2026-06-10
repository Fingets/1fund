/**
 * Hook for managing pledge history data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import historyData from "@/mock/pledgeHistory.json";
import type { Transaction } from "../_types/history.types";

/**
 * Hook to get pledge history transactions
 */
export function useHistoryData(): Transaction[] {
  return useMemo(() => {
    return historyData.transactions as Transaction[];
  }, []);
}
