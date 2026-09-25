/**
 * Audit Table Component
 * Server-paginated DataTable (one page of 50) over admin_audit_log. Read-only:
 * the per-row menu offers a single "Details" action that opens the drawer with
 * the full record. Action labels are translated via a key-map with the raw
 * value as fallback so unknown/new actions still render.
 */

"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import DataTable, { type ColumnDef } from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import { formatDate } from "@/utils/format";
import type { Json } from "@/types/database.types";
import {
  ACTION_LABEL_KEYS,
  AUDIT_PAGE_SIZE,
  type AuditLogRow,
} from "../_types/admin-audit.types";

interface AuditTableProps {
  rows: AuditLogRow[];
  totalCount: number;
  page: number;
  onPageChange: (page: number) => void;
  onSelect: (row: AuditLogRow) => void;
}

/**
 * "HH:MM" from the ISO string's UTC parts — manual (no Intl) for the same
 * SSR/CSR byte-identical reason as utils/format's formatDate.
 */
function formatTimeUTC(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "";
  const hours = String(d.getUTCHours()).padStart(2, "0");
  const minutes = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * Best-effort one-liner from the free-form details payload: prefer a human
 * reason, then the most common single-value fields the RPCs write.
 */
function summarize(details: Json): string | null {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    return null;
  }
  for (const key of ["reason", "decision", "to", "audience"]) {
    const value = details[key];
    if (typeof value === "string" && value) return value;
    if (typeof value === "number" || typeof value === "boolean") {
      return String(value);
    }
  }
  return null;
}

export function AuditTable({
  rows,
  totalCount,
  page,
  onPageChange,
  onSelect,
}: AuditTableProps) {
  const t = useTranslations("adminAudit");

  const columns = useMemo<ColumnDef<AuditLogRow, unknown>[]>(
    () => [
      {
        id: "when",
        header: () => t("table.headers.when"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-foreground">
            {formatDate(row.original.createdAt)}
            <span className="ml-1.5 text-xs text-muted">
              {formatTimeUTC(row.original.createdAt)}
            </span>
          </span>
        ),
      },
      {
        id: "admin",
        header: () => t("table.headers.admin"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="block truncate font-medium text-foreground">
            {row.original.adminName ?? "—"}
          </span>
        ),
      },
      {
        id: "action",
        header: () => t("table.headers.action"),
        enableSorting: false,
        size: 190,
        cell: ({ row }) => (
          <span className="inline-flex rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground/70">
            {ACTION_LABEL_KEYS[row.original.action]
              ? t(`actionLabels.${ACTION_LABEL_KEYS[row.original.action]}`)
              : row.original.action}
          </span>
        ),
      },
      {
        id: "target",
        header: () => t("table.headers.target"),
        enableSorting: false,
        size: 160,
        cell: ({ row }) =>
          row.original.targetTable ? (
            <div className="min-w-0">
              <div className="truncate text-muted">
                {row.original.targetTable}
              </div>
              {row.original.targetId && (
                <div className="truncate font-mono text-xs text-muted">
                  {row.original.targetId.slice(0, 8)}
                </div>
              )}
            </div>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        id: "summary",
        header: () => t("table.headers.summary"),
        enableSorting: false,
        size: 220,
        cell: ({ row }) => (
          <span className="block max-w-[220px] truncate text-muted">
            {summarize(row.original.details) ?? "—"}
          </span>
        ),
      },
    ],
    [t],
  );

  if (rows.length === 0) {
    return <DataEmpty title={t("table.empty")} icon="folder" />;
  }

  return (
    <DataTable
      columns={columns}
      data={rows}
      pageSize={AUDIT_PAGE_SIZE}
      manualPagination
      pageIndex={page}
      pageCount={Math.max(1, Math.ceil(totalCount / AUDIT_PAGE_SIZE))}
      totalRows={totalCount}
      onPageIndexChange={onPageChange}
      rowMenu={(entry) => [
        {
          label: t("actions.details"),
          iconName: "eye",
          onSelect: () => onSelect(entry),
        },
      ]}
    />
  );
}
