/**
 * Pledges Table Component
 * Server-paginated DataTable (one page of 50) with a per-row menu: Details
 * (opens the drawer) and, for authorized/captured pledges only, a
 * required-reason refund via the admin_initiate_refund RPC
 * (services/admin-money-service). The reason modal mirrors the KYC
 * reject-reason pattern: it owns the field, validation, submit lifecycle,
 * and outcome toasts.
 */

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import DataTable, { type ColumnDef } from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import Modal from "@/components/ui/modal";
import ActionButton from "@/components/ui/action-button";
import { Textarea } from "@/components/ui/form-controls";
import { cn } from "@/utils/class-names";
import { formatCurrency, formatDate } from "@/utils/format";
import { initiateRefund } from "@/services/admin-money-service";
import {
  FULFILLMENT_LABEL_KEYS,
  FULFILLMENT_PILL_CLASSES,
  PLEDGES_PAGE_SIZE,
  STATUS_LABEL_KEYS,
  STATUS_PILL_CLASSES,
  type AdminPledgeRow,
} from "../_types/admin-pledges.types";

interface PledgesTableProps {
  rows: AdminPledgeRow[];
  totalCount: number;
  page: number;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onSelectPledge: (pledge: AdminPledgeRow) => void;
}

export function PledgesTable({
  rows,
  totalCount,
  page,
  onPageChange,
  onRefresh,
  onSelectPledge,
}: PledgesTableProps) {
  const t = useTranslations("adminPledges");
  const [refundTarget, setRefundTarget] = useState<AdminPledgeRow | null>(null);

  const columns = useMemo<ColumnDef<AdminPledgeRow, unknown>[]>(
    () => [
      {
        id: "txnRef",
        header: () => t("table.headers.txnRef"),
        enableSorting: false,
        size: 170,
        cell: ({ row }) => (
          <span className="block truncate font-mono text-xs text-foreground">
            {row.original.txnRef}
          </span>
        ),
      },
      {
        id: "backer",
        header: () => t("table.headers.backer"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="block truncate text-muted">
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
            <div className="truncate font-medium text-foreground">
              {row.original.campaignName ?? "—"}
            </div>
            {row.original.campaignSlug && (
              <div className="truncate text-xs text-muted">
                {row.original.campaignSlug}
              </div>
            )}
          </div>
        ),
      },
      {
        id: "tier",
        header: () => t("table.headers.tier"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="block truncate text-muted">
            {row.original.tierName ?? "—"}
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
        id: "fulfillment",
        header: () => t("table.headers.fulfillment"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex rounded-full border px-3 py-1 text-xs font-medium",
              FULFILLMENT_PILL_CLASSES[row.original.fulfillment],
            )}
          >
            {FULFILLMENT_LABEL_KEYS[row.original.fulfillment]
              ? t(
                  `fulfillmentLabels.${FULFILLMENT_LABEL_KEYS[row.original.fulfillment]}`,
                )
              : row.original.fulfillment}
          </span>
        ),
      },
      {
        id: "pledged",
        header: () => t("table.headers.pledged"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatDate(row.original.pledgedAt)}
          </span>
        ),
      },
    ],
    [t],
  );

  if (rows.length === 0) {
    return <DataEmpty title={t("empty")} icon="folder" />;
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        pageSize={PLEDGES_PAGE_SIZE}
        manualPagination
        pageIndex={page}
        pageCount={Math.max(1, Math.ceil(totalCount / PLEDGES_PAGE_SIZE))}
        totalRows={totalCount}
        onPageIndexChange={onPageChange}
        rowMenu={(pledge) => {
          const items: {
            label: string;
            onSelect: () => void;
            tone?: "danger";
          }[] = [
            {
              label: t("actions.details"),
              onSelect: () => onSelectPledge(pledge),
            },
          ];
          // Refunds only make sense while money is held or taken.
          if (pledge.status === "authorized" || pledge.status === "captured") {
            items.push({
              label: t("actions.refund"),
              tone: "danger" as const,
              onSelect: () => setRefundTarget(pledge),
            });
          }
          return items;
        }}
      />
      {refundTarget && (
        <RefundReasonModal
          open
          onOpenChange={(next) => {
            if (!next) setRefundTarget(null);
          }}
          onConfirm={async (reason) => {
            await initiateRefund(refundTarget.id, reason);
            onRefresh();
          }}
        />
      )}
    </>
  );
}

/**
 * Requires a written reason before a refund is initiated (mirrors the KYC
 * reject-reason modal). The parent passes the actual RPC call; this modal owns
 * the reason field, validation, the submit lifecycle, and the outcome toasts.
 */
function RefundReasonModal({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the trimmed reason; should reject (throw) on failure. */
  onConfirm: (reason: string) => Promise<void>;
}) {
  const t = useTranslations("adminPledges.refundModal");
  const tToasts = useTranslations("adminPledges.toasts");
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (submitting) return;
    if (!next) {
      setReason("");
      setValidationError(null);
    }
    onOpenChange(next);
  };

  const handleConfirm = async () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setValidationError(t("validation"));
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(trimmed);
      toast.success(tToasts("refundInitiated"));
      setReason("");
      setValidationError(null);
      onOpenChange(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={t("title")}
      size="md"
      footer={
        <div className="grid grid-cols-2 gap-3">
          <ActionButton
            label={t("cancel")}
            variant="outline"
            className="w-full justify-center"
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
          />
          <ActionButton
            label={t("confirm")}
            className="w-full justify-center !bg-red-600 !text-white hover:!bg-red-700"
            onClick={handleConfirm}
            disabled={submitting}
          />
        </div>
      }
    >
      <Textarea
        label={t("label")}
        required
        value={reason}
        onChange={(value) => {
          setReason(value);
          if (validationError) setValidationError(null);
        }}
        placeholder={t("placeholder")}
        rows={4}
        error={validationError ?? undefined}
        disabled={submitting}
      />
    </Modal>
  );
}
