/**
 * KYC Queue Table Component
 * One server-side page of the review queue in a DataTable (manual pagination,
 * 50 rows/page) with a per-row menu: Review always; Approve / Reject…
 * shortcuts for pending rows.
 */

"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import DataTable, {
  type ColumnDef,
  type RowMenuItem,
} from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import LoadingState from "@/components/ui/loading-state";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import { Icon } from "@/utils/icon-mapping";
import { cn } from "@/utils/class-names";
import { formatDate } from "@/utils/format";
import {
  KYC_PAGE_SIZE,
  KYC_STATUS_BADGE_CLASSES,
  type KycQueueRow,
  type KycQueueTab,
} from "../_types/admin-kyc.types";

// Display-only translation keys for canonical data values (raw fallback).
const ROLE_KEYS: Record<string, string> = {
  founder: "roles.founder",
  supporter: "roles.supporter",
  admin: "roles.admin",
};

const STATUS_KEYS: Record<string, string> = {
  pending: "status.pending",
  verified: "status.verified",
  rejected: "status.rejected",
};

type Props = {
  rows: KycQueueRow[];
  tab: KycQueueTab;
  loading: boolean;
  page: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onReview: (row: KycQueueRow) => void;
  onApprove: (row: KycQueueRow) => void;
  onReject: (row: KycQueueRow) => void;
};

export function KycQueueTable({
  rows,
  tab,
  loading,
  page,
  totalCount,
  onPageChange,
  onReview,
  onApprove,
  onReject,
}: Props) {
  const t = useTranslations("adminKyc");

  const columns = useMemo<ColumnDef<KycQueueRow>[]>(
    () => [
      {
        id: "user",
        header: t("table.user"),
        cell: ({ row }) => {
          const name = row.original.profiles?.name ?? "—";
          const username = row.original.profiles?.username;
          return (
            <div className="flex items-center gap-3">
              <InitialAvatar name={name} className="h-9 w-9 text-sm" />
              <div className="min-w-0">
                <div className="truncate font-medium text-foreground">
                  {name}
                </div>
                {username && (
                  <div className="truncate text-xs text-muted">@{username}</div>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: "role",
        header: t("table.role"),
        size: 110,
        cell: ({ row }) => {
          const role = row.original.profiles?.role;
          if (!role) return <span className="text-muted">—</span>;
          return (
            <span className="text-sm text-foreground">
              {ROLE_KEYS[role] ? t(ROLE_KEYS[role]) : role}
            </span>
          );
        },
      },
      {
        id: "submitted",
        header: t("table.submitted"),
        size: 140,
        cell: ({ row }) =>
          row.original.submitted_at ? (
            <span className="text-sm text-foreground">
              {formatDate(row.original.submitted_at)}
            </span>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        id: "flags",
        header: t("table.flags"),
        size: 230,
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-1">
            <FlagChip
              ok={row.original.documents_submitted}
              label={t("flags.documents")}
            />
            <FlagChip
              ok={row.original.identity_verified}
              label={t("flags.identity")}
            />
            <FlagChip
              ok={row.original.address_verified}
              label={t("flags.address")}
            />
          </div>
        ),
      },
      {
        id: "status",
        header: t("table.status"),
        size: 120,
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border",
              KYC_STATUS_BADGE_CLASSES[row.original.status],
            )}
          >
            {STATUS_KEYS[row.original.status]
              ? t(STATUS_KEYS[row.original.status])
              : row.original.status}
          </span>
        ),
      },
      // The rejection reason only exists (and only fits) on the rejected tab.
      ...(tab === "rejected"
        ? ([
            {
              id: "reason",
              header: t("table.reason"),
              cell: ({ row }) =>
                row.original.rejected_reason ? (
                  <div
                    className="truncate text-sm text-muted"
                    title={row.original.rejected_reason}
                  >
                    {row.original.rejected_reason}
                  </div>
                ) : (
                  <span className="text-muted">—</span>
                ),
            },
          ] as ColumnDef<KycQueueRow>[])
        : []),
    ],
    [t, tab],
  );

  if (loading) {
    return <LoadingState className="py-16" />;
  }

  if (rows.length === 0) {
    return <DataEmpty title={t(`empty.${tab}`)} icon="users" />;
  }

  return (
    <DataTable
      columns={columns}
      data={rows}
      pageSize={KYC_PAGE_SIZE}
      manualPagination
      pageIndex={page}
      pageCount={Math.max(1, Math.ceil(totalCount / KYC_PAGE_SIZE))}
      totalRows={totalCount}
      onPageIndexChange={onPageChange}
      rowMenu={(row) => {
        const items: RowMenuItem[] = [
          {
            label: t("actions.review"),
            iconName: "eye",
            onSelect: () => onReview(row),
          },
        ];
        if (row.status === "pending") {
          items.push({
            label: t("actions.approve"),
            iconName: "check-circle",
            onSelect: () => onApprove(row),
          });
          items.push({
            label: t("actions.reject"),
            iconName: "x",
            onSelect: () => onReject(row),
            tone: "danger",
          });
        }
        return items;
      }}
    />
  );
}

/** Small inline chip for one verification flag (check = done, x = not yet). */
function FlagChip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        ok
          ? "border-green-500/20 bg-green-500/10 text-green-600"
          : "border-border bg-background text-muted",
      )}
    >
      <Icon name={ok ? "check" : "x"} size={11} className="flex-shrink-0" />
      {label}
    </span>
  );
}
