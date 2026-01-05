/**
 * Hook for managing investment history data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import historyData from "@/mock/investmentHistory.json";
import type { Transaction } from "../_types/history.types";

/**
 * Hook to get investment history transactions
 */
export function useHistoryData(): Transaction[] {
  return useMemo(() => {
    return historyData.transactions as Transaction[];
  }, []);
}
