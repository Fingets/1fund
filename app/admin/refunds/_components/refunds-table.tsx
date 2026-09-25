/**
 * Refunds Table Component
 * Server-paginated DataTable (one page of 50) with a per-row menu offering
 * "Mark completed" for initiated refunds only. The write goes through the
 * admin_complete_refund RPC via the hook's complete(), which flips the pledge
 * to 'refunded' (and releases the reward slot on live campaigns).
 */

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import DataTable, { type ColumnDef } from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { cn } from "@/utils/class-names";
import { formatCurrency, formatDate } from "@/utils/format";
import {
  REFUNDS_PAGE_SIZE,
  STATUS_LABEL_KEYS,
  STATUS_PILL_CLASSES,
  type AdminRefundRow,
} from "../_types/admin-refunds.types";

interface RefundsTableProps {
  rows: AdminRefundRow[];
  totalCount: number;
  page: number;
  onPageChange: (page: number) => void;
  onComplete: (refundId: string) => Promise<void>;
}

export function RefundsTable({
  rows,
  totalCount,
  page,
  onPageChange,
  onComplete,
}: RefundsTableProps) {
  const t = useTranslations("adminRefunds");
  const [confirmTarget, setConfirmTarget] = useState<AdminRefundRow | null>(
    null,
  );
  const [working, setWorking] = useState(false);

  const columns = useMemo<ColumnDef<AdminRefundRow, unknown>[]>(
    () => [
      {
        id: "backer",
        header: () => t("table.headers.backer"),
        enableSorting: false,
        size: 160,
        cell: ({ row }) => (
          <span className="block truncate font-medium text-foreground">
            {row.original.backerName ?? "—"}
          </span>
        ),
      },
      {
        id: "campaign",
        header: () => t("table.headers.campaign"),
        enableSorting: false,
        size: 200,
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="truncate text-foreground">
              {row.original.campaignName ?? "—"}
            </div>
            <div className="truncate text-xs text-muted">
              {row.original.campaignSlug}
            </div>
          </div>
        ),
      },
      {
        id: "pledge",
        header: () => t("table.headers.pledge"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="block truncate font-mono text-xs text-muted">
            {row.original.txnRef ?? "—"}
          </span>
        ),
      },
      {
        id: "amount",
        header: () => t("table.headers.amount"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="font-medium text-foreground">
            {formatCurrency(row.original.amount)}
          </span>
        ),
      },
      {
        id: "status",
        header: () => t("table.headers.status"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
              STATUS_PILL_CLASSES[row.original.status],
            )}
          >
            {STATUS_LABEL_KEYS[row.original.status]
              ? t(`statusLabels.${STATUS_LABEL_KEYS[row.original.status]}`)
              : row.original.status}
          </span>
        ),
      },
      {
        id: "expected",
        header: () => t("table.headers.expected"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span className="text-muted">
            {row.original.expectedAt
              ? formatDate(row.original.expectedAt)
              : "—"}
          </span>
        ),
      },
      {
        id: "completed",
        header: () => t("table.headers.completed"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span className="text-muted">
            {row.original.completedAt
              ? formatDate(row.original.completedAt)
              : "—"}
          </span>
        ),
      },
      {
        id: "created",
        header: () => t("table.headers.created"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    [t],
  );

  const runComplete = async (row: AdminRefundRow) => {
    setWorking(true);
    try {
      // Success toast + list refresh happen in the hook's complete().
      await onComplete(row.id);
      setConfirmTarget(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  if (rows.length === 0) {
    return <DataEmpty title={t("table.empty")} icon="folder" />;
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        pageSize={REFUNDS_PAGE_SIZE}
        manualPagination
        pageIndex={page}
        pageCount={Math.max(1, Math.ceil(totalCount / REFUNDS_PAGE_SIZE))}
        totalRows={totalCount}
        onPageIndexChange={onPageChange}
        rowMenu={(refund) =>
          refund.status === "initiated"
            ? [
                {
                  label: t("actions.markCompleted"),
                  iconName: "check-circle",
                  onSelect: () => setConfirmTarget(refund),
                },
              ]
            : []
        }
      />
      {confirmTarget && (
        <ConfirmationModal
          open
          title={t("confirm.title")}
          description={t("confirm.body", {
            backer: confirmTarget.backerName ?? "—",
            amount: formatCurrency(confirmTarget.amount),
          })}
          confirmText={t("confirm.confirm")}
          cancelText={t("confirm.cancel")}
          loading={working}
          onConfirm={() => runComplete(confirmTarget)}
          onCancel={() => setConfirmTarget(null)}
          iconName="check"
        />
      )}
    </>
  );
}
