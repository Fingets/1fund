/**
 * Admin pledges list — one server page of 50 pledges per fetch.
 *
 * pledges (+ the profiles/campaigns/reward_tiers embeds) are admin-readable
 * under the pledges_admin_read RLS policy, so the browser client queries them
 * directly (txn_ref search + status/fulfillment filters + `.range()`
 * pagination with an exact count), newest pledge first.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import {
  PLEDGES_PAGE_SIZE,
  type AdminPledgeRow,
  type AdminPledgesFilters,
} from "../_types/admin-pledges.types";

const DEFAULT_FILTERS: AdminPledgesFilters = {
  search: "",
  statusFilter: "all",
  fulfillmentFilter: "all",
};

export function useAdminPledgesData() {
  const t = useTranslations("adminPledges");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [rows, setRows] = useState<AdminPledgeRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [filters, setFiltersState] =
    useState<AdminPledgesFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  /** Any filter change starts back at the first page. */
  const setFilters = useCallback((next: AdminPledgesFilters) => {
    setFiltersState(next);
    setPage(0);
  }, []);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setLoading(true);
    (async () => {
      try {
        let query = supabase
          .from("pledges")
          .select(
            "id, txn_ref, amount, status, reward_fulfillment_status, pledged_at, backer:profiles!pledges_backer_id_fkey(name), campaign:campaigns!pledges_campaign_id_fkey(name, slug), tier:reward_tiers(name)",
            { count: "exact" },
          );
        // Strip the PostgREST filter metacharacters instead of escaping —
        // txn_refs never legitimately contain them.
        const q = filters.search.trim().replace(/[%,()]/g, "");
        if (q) {
          query = query.ilike("txn_ref", `%${q}%`);
        }
        if (filters.statusFilter !== "all") {
          query = query.eq("status", filters.statusFilter);
        }
        if (filters.fulfillmentFilter !== "all") {
          query = query.eq(
            "reward_fulfillment_status",
            filters.fulfillmentFilter,
          );
        }
        const from = page * PLEDGES_PAGE_SIZE;
        const { data, count, error } = await query
          .order("pledged_at", { ascending: false })
          .range(from, from + PLEDGES_PAGE_SIZE - 1);
        if (error) throw error;

        if (!active) return;
        setRows(
          (data ?? []).map((p) => ({
            id: p.id,
            txnRef: p.txn_ref,
            backerName: p.backer?.name ?? null,
            campaignName: p.campaign?.name ?? null,
            campaignSlug: p.campaign?.slug ?? null,
            tierName: p.tier?.name ?? null,
            amount: p.amount,
            status: p.status,
            fulfillment: p.reward_fulfillment_status,
            pledgedAt: p.pledged_at,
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
  };
}
