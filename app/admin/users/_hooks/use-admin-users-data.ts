/**
 * Admin users list — one server page of 50 profiles per fetch.
 *
 * The browser client queries profiles through the database-authorized admin
 * read policy (search + role/status filters + `.range()` pagination with an
 * exact count). Emails live in auth.users and are merged in afterwards via the
 * admin_user_emails RPC (services/admin-users-service). Suspend/reactivate
 * updates rows locally through `updateRowStatus` — no refetch needed.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { getUserEmails } from "@/services/admin-users-service";
import {
  USERS_PAGE_SIZE,
  type AdminAccountStatus,
  type AdminUserRow,
  type AdminUsersFilters,
} from "../_types/admin-users.types";

const DEFAULT_FILTERS: AdminUsersFilters = {
  search: "",
  roleFilter: "all",
  statusFilter: "all",
};

export function useAdminUsersData() {
  const t = useTranslations("adminUsers");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [filters, setFiltersState] =
    useState<AdminUsersFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  /** Any filter change starts back at the first page. */
  const setFilters = useCallback((next: AdminUsersFilters) => {
    setFiltersState(next);
    setPage(0);
  }, []);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  /** Local mutator so suspend/reactivate updates the table without a refetch. */
  const updateRowStatus = useCallback(
    (id: string, status: AdminAccountStatus) => {
      setRows((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status } : row)),
      );
    },
    [],
  );

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setLoading(true);
    (async () => {
      try {
        let query = supabase
          .from("profiles")
          .select(
            "id, role, status, name, username, created_at, identity_verified",
            { count: "exact" },
          );
        // Strip the PostgREST filter metacharacters instead of escaping —
        // names/usernames never legitimately contain them.
        const q = filters.search.trim().replace(/[%,()]/g, "");
        if (q) {
          query = query.or(`name.ilike.%${q}%,username.ilike.%${q}%`);
        }
        if (filters.roleFilter !== "all") {
          query = query.eq("role", filters.roleFilter);
        }
        if (filters.statusFilter !== "all") {
          query = query.eq("status", filters.statusFilter);
        }
        const from = page * USERS_PAGE_SIZE;
        const { data, count, error } = await query
          .order("created_at", { ascending: false })
          .range(from, from + USERS_PAGE_SIZE - 1);
        if (error) throw error;

        const profiles = data ?? [];
        let emails = new Map<string, string>();
        try {
          emails = await getUserEmails(profiles.map((p) => p.id));
        } catch {
          // Email lookup is a separate admin RPC — the list still renders
          // (email column shows a dash) if it fails.
        }
        if (!active) return;
        setRows(
          profiles.map((p) => ({
            id: p.id,
            role: p.role,
            status: p.status,
            name: p.name,
            username: p.username,
            createdAt: p.created_at,
            identityVerified: p.identity_verified,
            email: emails.get(p.id) ?? null,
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
  }, [page, filters, fetchIndex]);

  return {
    rows,
    totalCount,
    page,
    setPage,
    filters,
    setFilters,
    loading,
    refresh,
    updateRowStatus,
  };
}
