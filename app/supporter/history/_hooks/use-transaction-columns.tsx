/**
 * Hook for transaction table column definitions
 * Encapsulates column configuration logic
 */

import { useMemo } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatDate } from "@/utils/date";
import { useCurrency } from "@/hooks/use-currency";
import type { ColumnDef } from "@/components/ui/data-table";
import type { Transaction } from "../_types/history.types";

/**
 * Gets funding type badge color (reward pledges are green)
 */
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

/**
 * Hook to get transaction table column definitions
 */
export function useTransactionColumns(): ColumnDef<Transaction>[] {
  const t = useTranslations("supporterRewards.history");
  const { format } = useCurrency();

  return useMemo(
    () => [
      {
        accessorKey: "transactionId",
        header: t("columns.transactionId"),
        cell: ({ row }) => (
          <div className="font-mono text-sm text-foreground">
            {row.original.transactionId}
          </div>
        ),
      },
      {
        accessorKey: "projectName",
        header: t("columns.campaign"),
        cell: ({ row }) => (
          <div className="font-semibold text-foreground">
            {row.original.projectName}
          </div>
        ),
      },
      {
        accessorKey: "fundingType",
        header: t("columns.type"),
        cell: () => (
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${getFundingTypeBadgeColor()}`}
          >
            {t("fundingType.reward")}
          </span>
        ),
      },
      {
        accessorKey: "date",
        header: t("columns.date"),
        cell: ({ row }) => (
          <div className="text-foreground">{formatDate(row.original.date)}</div>
        ),
      },
      {
        accessorKey: "amount",
        header: t("columns.amount"),
        cell: ({ row }) => (
          <div className="font-semibold text-foreground">
            {format(row.original.amount)}
          </div>
        ),
      },
      {
        id: "rewardTier",
        header: t("columns.rewardTier"),
        cell: ({ row }) => {
          const transaction = row.original;
          if (transaction.rewardTier) {
            return (
              <div className="text-foreground">{transaction.rewardTier}</div>
            );
          }
          return <div className="text-muted">—</div>;
        },
      },
      {
        accessorKey: "status",
        header: t("columns.status"),
        cell: ({ row }) => (
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border border-[var(--accent)] bg-[var(--accent)]/10 text-accent">
            {STATUS_KEYS[row.original.status]
              ? t(`status.${STATUS_KEYS[row.original.status]}`)
              : row.original.status}
          </span>
        ),
      },
      {
        id: "actions",
        header: t("columns.actions"),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-2">
              <Link href={`/supporter/history/${row.original.transactionId}`}>
                <span className="text-sm text-accent hover:underline cursor-pointer">
                  {t("viewDetails")}
                </span>
              </Link>
            </div>
          );
        },
      },
    ],
    [t, format],
  );
}
