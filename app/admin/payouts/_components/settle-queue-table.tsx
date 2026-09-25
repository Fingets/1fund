/**
 * Settle Queue Table Component
 * Client-paginated DataTable of active campaigns past their deadline, with an
 * all-or-nothing outcome pill on the raised column. "Settle…" opens a
 * ConfirmationModal previewing raised vs. goal — the platform fee rate lives
 * in platform_settings and is applied by the settle RPC, so the preview shows
 * the gross and explains that the fee is deducted at settlement.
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
  WILL_REFUND_PILL_CLASSES,
  WILL_SUCCEED_PILL_CLASSES,
  type SettleQueueRow,
} from "../_types/admin-payouts.types";

interface SettleQueueTableProps {
  rows: SettleQueueRow[];
  onSettle: (campaignId: string) => Promise<void>;
}

export function SettleQueueTable({ rows, onSettle }: SettleQueueTableProps) {
  const t = useTranslations("adminPayouts");
  const [confirmTarget, setConfirmTarget] = useState<SettleQueueRow | null>(
    null,
  );
  const [working, setWorking] = useState(false);

  const columns = useMemo<ColumnDef<SettleQueueRow, unknown>[]>(
    () => [
      {
        id: "campaign",
        header: () => t("queue.headers.campaign"),
        enableSorting: false,
        size: 220,
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="truncate font-medium text-foreground">
              {row.original.name}
            </div>
            <div className="truncate text-xs text-muted">
              {row.original.slug}
            </div>
          </div>
        ),
      },
      {
        id: "owner",
        header: () => t("queue.headers.owner"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="block truncate text-muted">
            {row.original.ownerName ?? "—"}
          </span>
        ),
      },
      {
        id: "goal",
        header: () => t("queue.headers.goal"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatCurrency(row.original.fundingGoal)}
          </span>
        ),
      },
      {
        id: "raised",
        header: () => t("queue.headers.raised"),
        enableSorting: false,
        size: 180,
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {formatCurrency(row.original.fundsRaised)}
            </div>
            <span
              className={cn(
                "mt-1 inline-flex rounded-full border px-2 py-0.5 text-xs font-medium",
                row.original.willSucceed
                  ? WILL_SUCCEED_PILL_CLASSES
                  : WILL_REFUND_PILL_CLASSES,
              )}
            >
              {row.original.willSucceed
                ? t("queue.willSucceed")
                : t("queue.willRefund")}
            </span>
          </div>
        ),
      },
      {
        id: "backers",
        header: () => t("queue.headers.backers"),
        enableSorting: false,
        size: 100,
        cell: ({ row }) => (
          <span className="text-muted tabular-nums">
            {row.original.backersCount}
          </span>
        ),
      },
      {
        id: "deadline",
        header: () => t("queue.headers.deadline"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatDate(row.original.deadline)}
          </span>
        ),
      },
    ],
    [t],
  );

  const runSettle = async (row: SettleQueueRow) => {
    setWorking(true);
    try {
      await onSettle(row.id);
      setConfirmTarget(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  if (rows.length === 0) {
    return <DataEmpty title={t("queue.empty")} icon="folder" />;
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        rowMenu={(campaign) => [
          {
            label: t("queue.settleAction"),
            iconName: "check-circle",
            onSelect: () => setConfirmTarget(campaign),
          },
        ]}
      />
      {confirmTarget && (
        <ConfirmationModal
          open
          title={t("queue.confirm.title")}
          description={t("queue.confirm.body", {
            name: confirmTarget.name,
            raised: formatCurrency(confirmTarget.fundsRaised),
            goal: formatCurrency(confirmTarget.fundingGoal),
          })}
          confirmText={t("queue.confirm.confirm")}
          cancelText={t("queue.confirm.cancel")}
          loading={working}
          onConfirm={() => runSettle(confirmTarget)}
          onCancel={() => setConfirmTarget(null)}
          iconName="check"
        />
      )}
    </>
  );
}
