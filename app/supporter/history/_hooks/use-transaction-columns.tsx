/**
 * Hook for transaction table column definitions
 * Encapsulates column configuration logic
 */

import { useMemo } from "react";
import Link from "next/link";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import type { ColumnDef } from "@/components/ui/data-table";
import type { Transaction } from "../_types/history.types";

/**
 * Gets funding type badge color (reward pledges are green)
 */
function getFundingTypeBadgeColor(): string {
  return "bg-green-500/10 text-green-600 border-green-500/20";
}

/**
 * Formats funding type display name
 */
function formatFundingType(): string {
  return "Reward";
}

/**
 * Hook to get transaction table column definitions
 */
export function useTransactionColumns(): ColumnDef<Transaction>[] {
  return useMemo(
    () => [
      {
        accessorKey: "transactionId",
        header: "Transaction ID",
        cell: ({ row }) => (
          <div className="font-mono text-sm text-[var(--foreground)]">
            {row.original.transactionId}
          </div>
        ),
      },
      {
        accessorKey: "projectName",
        header: "Campaign",
        cell: ({ row }) => (
          <div className="font-semibold text-[var(--foreground)]">
            {row.original.projectName}
          </div>
        ),
      },
      {
        accessorKey: "fundingType",
        header: "Type",
        cell: ({ row }) => (
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getFundingTypeBadgeColor()}`}
          >
            {formatFundingType()}
          </span>
        ),
      },
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => (
          <div className="text-[var(--foreground)]">
            {formatDate(row.original.date)}
          </div>
        ),
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => (
          <div className="font-semibold text-[var(--foreground)]">
            {formatCurrency(row.original.amount)}
          </div>
        ),
      },
      {
        id: "rewardTier",
        header: "Reward Tier",
        cell: ({ row }) => {
          const transaction = row.original;
          if (transaction.rewardTier) {
            return (
              <div className="text-[var(--foreground)]">
                {transaction.rewardTier}
              </div>
            );
          }
          return <div className="text-[var(--muted)]">—</div>;
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
            {row.original.status}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-2">
              <Link href={`/supporter/history/${row.original.transactionId}`}>
                <span className="text-sm text-[var(--accent)] hover:underline cursor-pointer">
                  View Details
                </span>
              </Link>
            </div>
          );
        },
      },
    ],
    [],
  );
}
