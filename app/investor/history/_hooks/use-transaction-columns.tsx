/**
 * Hook for transaction table column definitions
 * Encapsulates column configuration logic
 */

import { useMemo } from "react";
import Link from "next/link";
import { formatCurrency } from "@/utils/format";
import { formatDate } from "@/utils/date";
import { formatPercentage } from "@/utils/format";
import type { ColumnDef } from "@/components/ui/data-table";
import type { Transaction } from "../_types/history.types";

/**
 * Project name to ID mapping (mock - in real app would come from data)
 */
const PROJECT_ID_MAP: Record<string, string> = {
  "EcoTech Solutions": "ecotech-solutions",
  "HealthAI Diagnostics": "healthai-diagnostics",
  "FoodWaste Zero": "foodwaste-zero",
  QuantumSecure: "quantumsecure",
  "EduLearn VR": "edulearn-vr",
  GreenMobility: "greenmobility",
};

/**
 * Gets project ID from project name
 */
function getProjectId(projectName: string): string {
  return (
    PROJECT_ID_MAP[projectName] ||
    projectName.toLowerCase().replace(/\s+/g, "-")
  );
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
        header: "Project Name",
        cell: ({ row }) => (
          <div className="font-semibold text-[var(--foreground)]">
            {row.original.projectName}
          </div>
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
        accessorKey: "equityPercent",
        header: "Equity %",
        cell: ({ row }) => (
          <div className="text-[var(--foreground)]">
            {formatPercentage(row.original.equityPercent)}
          </div>
        ),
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
          const projectId = getProjectId(row.original.projectName);
          return (
            <div className="flex items-center gap-2">
              <Link href={`/investor/projects/${projectId}`}>
                <span className="text-sm text-[var(--accent)] hover:underline">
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
