/**
 * Payouts Table Component
 * Client-paginated DataTable over the payouts pipeline (payouts_admin_read).
 * The per-row menu offers the one legal step for the row's status — mark sent
 * (processing) or mark received (sent) — via the admin_advance_payout RPC.
 */

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import DataTable, {
  type ColumnDef,
  type RowMenuItem,
} from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import { cn } from "@/utils/class-names";
import { formatCurrency, formatDate, formatPercentage } from "@/utils/format";
import {
  PAYOUT_STATUS_LABEL_KEYS,
  PAYOUT_STATUS_PILL_CLASSES,
  PAYOUT_STATUS_PILL_FALLBACK,
  type AdminPayoutRow,
} from "../_types/admin-payouts.types";

interface PayoutsTableProps {
  rows: AdminPayoutRow[];
  onAdvance: (payoutId: string) => Promise<void>;
}

/** Renders an ISO date or an em dash for the not-yet-reached steps. */
function DateCell({ value }: { value: string | null }) {
  return <span className="text-muted">{value ? formatDate(value) : "—"}</span>;
}

export function PayoutsTable({ rows, onAdvance }: PayoutsTableProps) {
  const t = useTranslations("adminPayouts");
  const [working, setWorking] = useState(false);

  const columns = useMemo<ColumnDef<AdminPayoutRow, unknown>[]>(
    () => [
      {
        id: "campaign",
        header: () => t("pipeline.headers.campaign"),
        enableSorting: false,
        size: 200,
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="truncate font-medium text-foreground">
              {row.original.campaignName ?? "—"}
            </div>
            <div className="truncate text-xs text-muted">
              {row.original.campaignSlug ?? ""}
            </div>
          </div>
        ),
      },
      {
        id: "creator",
        header: () => t("pipeline.headers.creator"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="block truncate text-muted">
            {row.original.creatorName ?? "—"}
          </span>
        ),
      },
      {
        id: "gross",
        header: () => t("pipeline.headers.gross"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="text-foreground">
            {formatCurrency(row.original.grossAmount)}
          </span>
        ),
      },
      {
        id: "fee",
        header: () => t("pipeline.headers.fee"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <div>
            <div className="text-muted">
              {formatCurrency(row.original.platformFeeAmount)}
            </div>
            <div className="text-xs text-muted">
              {formatPercentage(row.original.platformFeeRate * 100)}
            </div>
          </div>
        ),
      },
      {
        id: "net",
        header: () => t("pipeline.headers.net"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="font-semibold text-foreground">
            {formatCurrency(row.original.netAmount)}
          </span>
        ),
      },
      {
        id: "status",
        header: () => t("pipeline.headers.status"),
        enableSorting: false,
        size: 120,
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
              PAYOUT_STATUS_PILL_CLASSES[row.original.status] ??
                PAYOUT_STATUS_PILL_FALLBACK,
            )}
          >
            {PAYOUT_STATUS_LABEL_KEYS[row.original.status]
              ? t(
                  `pipeline.statusLabels.${PAYOUT_STATUS_LABEL_KEYS[row.original.status]}`,
                )
              : row.original.status}
          </span>
        ),
      },
      {
        id: "settled",
        header: () => t("pipeline.headers.settled"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => <DateCell value={row.original.settledAt} />,
      },
      {
        id: "sent",
        header: () => t("pipeline.headers.sent"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => <DateCell value={row.original.sentAt} />,
      },
      {
        id: "received",
        header: () => t("pipeline.headers.received"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => <DateCell value={row.original.receivedAt} />,
      },
    ],
    [t],
  );

  const runAdvance = async (row: AdminPayoutRow) => {
    if (working) return;
    setWorking(true);
    try {
      await onAdvance(row.id);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  if (rows.length === 0) {
    return <DataEmpty title={t("pipeline.empty")} icon="folder" />;
  }

  return (
    <DataTable
      columns={columns}
      data={rows}
      rowMenu={(payout) => {
        const items: RowMenuItem[] = [];
        if (payout.status === "processing") {
          items.push({
            label: t("pipeline.markSent"),
            iconName: "send",
            onSelect: () => runAdvance(payout),
          });
        } else if (payout.status === "sent") {
          items.push({
            label: t("pipeline.markReceived"),
            iconName: "check-circle",
            onSelect: () => runAdvance(payout),
          });
        }
        return items;
      }}
    />
  );
}
