/**
 * Users Table Component
 * Server-paginated DataTable (one page of 50) with a per-row menu: view
 * details + suspend/reactivate (confirmed, disabled for admin rows — the RPC
 * forbids touching admins anyway).
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import DataTable, { type ColumnDef } from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { InitialAvatar } from "@/components/ui/initial-avatar";
import { Icon } from "@/utils/icon-mapping";
import { cn } from "@/utils/class-names";
import { formatDate } from "@/utils/format";
import { setAccountStatus } from "@/services/admin-users-service";
import {
  USERS_PAGE_SIZE,
  type AdminAccountStatus,
  type AdminUserRow,
} from "../_types/admin-users.types";

interface UsersTableProps {
  rows: AdminUserRow[];
  totalCount: number;
  page: number;
  onPageChange: (page: number) => void;
  onViewDetails: (user: AdminUserRow) => void;
  onStatusChange: (id: string, status: AdminAccountStatus) => void;
}

/** Maps role data values to translation keys (values stay untouched). */
const ROLE_KEYS: Record<string, string> = {
  founder: "founder",
  supporter: "supporter",
  admin: "admin",
};

/** Maps account-status data values to translation keys. */
const STATUS_KEYS: Record<string, string> = {
  active: "active",
  suspended: "suspended",
};

export function UsersTable({
  rows,
  totalCount,
  page,
  onPageChange,
  onViewDetails,
  onStatusChange,
}: UsersTableProps) {
  const t = useTranslations("adminUsers");
  const [pending, setPending] = useState<{
    user: AdminUserRow;
    nextStatus: AdminAccountStatus;
  } | null>(null);
  const [working, setWorking] = useState(false);

  const columns = useMemo<ColumnDef<AdminUserRow, unknown>[]>(
    () => [
      {
        id: "user",
        header: () => t("table.headers.user"),
        enableSorting: false,
        size: 220,
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <InitialAvatar
              name={row.original.name}
              className="h-9 w-9 text-sm"
            />
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
                {row.original.name}
              </div>
              {row.original.username && (
                <div className="truncate text-xs text-muted">
                  @{row.original.username}
                </div>
              )}
            </div>
          </div>
        ),
      },
      {
        id: "email",
        header: () => t("table.headers.email"),
        enableSorting: false,
        size: 200,
        cell: ({ row }) => (
          <span className="block truncate text-muted">
            {row.original.email ?? "—"}
          </span>
        ),
      },
      {
        id: "role",
        header: () => t("table.headers.role"),
        enableSorting: false,
        size: 110,
        cell: ({ row }) =>
          ROLE_KEYS[row.original.role]
            ? t(`roles.${ROLE_KEYS[row.original.role]}`)
            : row.original.role,
      },
      {
        id: "status",
        header: () => t("table.headers.status"),
        enableSorting: false,
        size: 120,
        cell: ({ row }) => (
          <span
            className={cn(
              "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
              row.original.status === "suspended"
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-border bg-[var(--surface)] text-foreground/70",
            )}
          >
            {STATUS_KEYS[row.original.status]
              ? t(`statuses.${STATUS_KEYS[row.original.status]}`)
              : row.original.status}
          </span>
        ),
      },
      {
        id: "verified",
        header: () => t("table.headers.verified"),
        enableSorting: false,
        size: 90,
        cell: ({ row }) =>
          row.original.identityVerified ? (
            <Icon name="check" size={16} className="text-sky-600" />
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        id: "joined",
        header: () => t("table.headers.joined"),
        enableSorting: false,
        size: 140,
        cell: ({ row }) => (
          <span className="text-muted">
            {formatDate(row.original.createdAt)}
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
        icon="users"
      />
    );
  }

  const confirmKey =
    pending?.nextStatus === "suspended"
      ? "suspendConfirm"
      : "reactivateConfirm";

  const handleConfirm = async () => {
    if (!pending) return;
    setWorking(true);
    try {
      await setAccountStatus(pending.user.id, pending.nextStatus);
      onStatusChange(pending.user.id, pending.nextStatus);
      toast.success(
        t(
          pending.nextStatus === "suspended"
            ? "toasts.suspended"
            : "toasts.reactivated",
        ),
      );
      setPending(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  return (
    <>
      <DataTable
        columns={
          IDENTITY_VERIFICATION_ENABLED
            ? columns
            : columns.filter((column) => column.id !== "verified")
        }
        data={rows}
        pageSize={USERS_PAGE_SIZE}
        manualPagination
        pageIndex={page}
        pageCount={Math.max(1, Math.ceil(totalCount / USERS_PAGE_SIZE))}
        totalRows={totalCount}
        onPageIndexChange={onPageChange}
        rowMenu={(user) => [
          {
            label: t("actions.viewDetails"),
            iconName: "eye",
            onSelect: () => onViewDetails(user),
          },
          user.status === "suspended"
            ? {
                label: t("actions.reactivate"),
                iconName: "user-check",
                onSelect: () => setPending({ user, nextStatus: "active" }),
                disabled: user.role === "admin",
              }
            : {
                label: t("actions.suspend"),
                iconName: "user-x",
                tone: "danger" as const,
                onSelect: () => setPending({ user, nextStatus: "suspended" }),
                disabled: user.role === "admin",
              },
        ]}
      />
      {pending && (
        <ConfirmationModal
          open
          tone={pending.nextStatus === "suspended" ? "danger" : "default"}
          title={t(`actions.${confirmKey}.title`)}
          description={t(`actions.${confirmKey}.body`, {
            name: pending.user.name,
          })}
          confirmText={t(`actions.${confirmKey}.confirm`)}
          cancelText={t(`actions.${confirmKey}.cancel`)}
          loading={working}
          onConfirm={handleConfirm}
          onCancel={() => setPending(null)}
        />
      )}
    </>
  );
}
