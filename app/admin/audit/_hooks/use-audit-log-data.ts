/**
 * Admin audit log — one server page of 50 entries per fetch.
 *
 * admin_audit_log is admin-readable under RLS (audit_admin_read), so the
 * browser client queries it directly (action + date-range filters and
 * `.range()` pagination with an exact count, newest first). The acting admin's
 * name is embedded via the admin_id foreign key.
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/backend/client";
import {
  AUDIT_PAGE_SIZE,
  type AdminAuditFilters,
  type AuditLogRow,
} from "../_types/admin-audit.types";

const DEFAULT_FILTERS: AdminAuditFilters = {
  actionFilter: "all",
  from: "",
  to: "",
};

export function useAuditLogData() {
  const t = useTranslations("adminAudit");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [rows, setRows] = useState<AuditLogRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [filters, setFiltersState] =
    useState<AdminAuditFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);

  /** Any filter change starts back at the first page. */
  const setFilters = useCallback((next: AdminAuditFilters) => {
    setFiltersState(next);
    setPage(0);
  }, []);

  useEffect(() => {
    const backend = createClient();
    let active = true;
    setLoading(true);
    (async () => {
      try {
        let query = backend
          .from("admin_audit_log")
          .select(
            "id, action, target_table, target_id, details, created_at, admin:profiles!admin_audit_log_admin_id_fkey(name)",
            { count: "exact" },
          );
        if (!IDENTITY_VERIFICATION_ENABLED) {
          query = query.not("action", "in", "(review_kyc,revoke_kyc)");
        }
        if (filters.actionFilter !== "all") {
          query = query.eq("action", filters.actionFilter);
        }
        if (filters.from) {
          query = query.gte("created_at", filters.from);
        }
        if (filters.to) {
          // Inclusive end of the selected day (created_at is a timestamptz).
          query = query.lte("created_at", `${filters.to}T23:59:59Z`);
        }
        const from = page * AUDIT_PAGE_SIZE;
        const { data, count, error } = await query
          .order("created_at", { ascending: false })
          .range(from, from + AUDIT_PAGE_SIZE - 1);
        if (error) throw error;

        if (!active) return;
        setRows(
          (data ?? []).map((entry) => ({
            id: entry.id,
            adminName: entry.admin?.name ?? null,
            action: entry.action,
            targetTable: entry.target_table,
            targetId: entry.target_id,
            details: entry.details,
            createdAt: entry.created_at,
          })),
        );
        setTotalCount(count ?? 0);
      } catch {
        if (!active) return;
        setRows([]);
        setTotalCount(0);
        toast.error(tRef.current("toasts.loadFailed"));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [page, filters]);

  return {
    rows,
    totalCount,
    page,
    setPage,
    filters,
    setFilters,
    loading,
  };
}
