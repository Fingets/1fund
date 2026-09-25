/**
 * Testimonials Table Component
 * Client-paginated DataTable over the full curated set, with a per-row menu:
 * edit (opens the form modal via the parent), publish/unpublish toggle, and a
 * confirmed danger delete. Role values are DB enum data — translated for
 * display only via a key-map with raw fallback.
 */

"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import DataTable, { type ColumnDef } from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { cn } from "@/utils/class-names";
import { formatCurrency } from "@/utils/format";
import type { TestimonialRow } from "../_types/admin-testimonials.types";

interface TestimonialsTableProps {
  rows: TestimonialRow[];
  onEdit: (row: TestimonialRow) => void;
  /** `published` is the next value to set. */
  onTogglePublished: (id: string, published: boolean) => void;
  /** Resolves true on success (the confirm modal closes only then). */
  onDelete: (id: string) => Promise<boolean>;
}

/** Maps testimonial_role data values to translation keys (values stay raw). */
const ROLE_KEYS: Record<string, string> = {
  Supporter: "supporter",
  Creator: "creator",
};

export function TestimonialsTable({
  rows,
  onEdit,
  onTogglePublished,
  onDelete,
}: TestimonialsTableProps) {
  const t = useTranslations("adminTestimonials");
  const [pendingDelete, setPendingDelete] = useState<TestimonialRow | null>(
    null,
  );
  const [working, setWorking] = useState(false);

  const columns = useMemo<ColumnDef<TestimonialRow, unknown>[]>(
    () => [
      {
        id: "name",
        header: () => t("table.headers.name"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="block truncate font-medium text-foreground">
            {row.original.name}
          </span>
        ),
      },
      {
        id: "role",
        header: () => t("table.headers.role"),
        enableSorting: false,
        size: 100,
        cell: ({ row }) =>
          ROLE_KEYS[row.original.role]
            ? t(`roles.${ROLE_KEYS[row.original.role]}`)
            : row.original.role,
      },
      {
        id: "project",
        header: () => t("table.headers.project"),
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <span className="block truncate text-muted">
            {row.original.project_supported}
          </span>
        ),
      },
      {
        id: "feedback",
        header: () => t("table.headers.feedback"),
        enableSorting: false,
        size: 260,
        cell: ({ row }) => (
          <span className="line-clamp-2 whitespace-normal text-muted">
            {row.original.feedback}
          </span>
        ),
      },
      {
        id: "pledge",
        header: () => t("table.headers.pledge"),
        enableSorting: false,
        size: 130,
        cell: ({ row }) =>
          row.original.pledge_amount != null ? (
            <span className="block truncate">
              {formatCurrency(row.original.pledge_amount)}
            </span>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        id: "sortOrder",
        header: () => t("table.headers.sortOrder"),
        enableSorting: false,
        size: 80,
        cell: ({ row }) => (
          <span className="text-muted">{row.original.sort_order}</span>
        ),
      },
      {
        id: "published",
        header: () => t("table.headers.published"),
        enableSorting: false,
        size: 120,
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
              row.original.published
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-border bg-[var(--surface)] text-foreground/70",
            )}
          >
            {row.original.published
              ? t("status.published")
              : t("status.hidden")}
          </span>
        ),
      },
    ],
    [t],
  );

  if (rows.length === 0) {
    return (
      <DataEmpty
        title={t("empty.title")}
        description={t("empty.description")}
        icon="message"
      />
    );
  }

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setWorking(true);
    const ok = await onDelete(pendingDelete.id);
    setWorking(false);
    if (ok) setPendingDelete(null);
  };

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        rowMenu={(row) => [
          {
            label: t("actions.edit"),
            iconName: "edit",
            onSelect: () => onEdit(row),
          },
          row.published
            ? {
                label: t("actions.unpublish"),
                iconName: "eye-off",
                onSelect: () => onTogglePublished(row.id, false),
              }
            : {
                label: t("actions.publish"),
                iconName: "globe",
                onSelect: () => onTogglePublished(row.id, true),
              },
          {
            label: t("actions.delete"),
            iconName: "trash",
            tone: "danger" as const,
            onSelect: () => setPendingDelete(row),
          },
        ]}
      />
      {pendingDelete && (
        <ConfirmationModal
          open
          tone="danger"
          title={t("actions.deleteConfirm.title")}
          description={t("actions.deleteConfirm.body", {
            name: pendingDelete.name,
          })}
          confirmText={t("actions.deleteConfirm.confirm")}
          cancelText={t("actions.deleteConfirm.cancel")}
          loading={working}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </>
  );
}
