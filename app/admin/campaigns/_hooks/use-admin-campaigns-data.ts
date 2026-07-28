/**
 * Admin campaigns list — one server page of 50 campaigns per fetch.
 *
 * campaigns + campaign_interest_stats are world-readable under RLS, so the
 * browser client queries them directly (search/status/category filters +
 * `.range()` pagination with an exact count). Displayed figures are RESERVED
 * INTEREST (no-payment launch) from the campaign_interest_stats view, merged
 * in with one batched `.in()` query. The review queue badge is a head-only
 * count of submitted campaigns.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import {
  CAMPAIGNS_PAGE_SIZE,
  type AdminCampaignRow,
  type AdminCampaignsFilters,
  type CampaignsView,
} from "../_types/admin-campaigns.types";

const DEFAULT_FILTERS: AdminCampaignsFilters = {
  search: "",
  statusFilter: "all",
  categoryFilter: "all",
};

export function useAdminCampaignsData() {
  const t = useTranslations("adminCampaigns");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [rows, setRows] = useState<AdminCampaignRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [queueCount, setQueueCount] = useState(0);
  const [page, setPage] = useState(0);
  const [view, setViewState] = useState<CampaignsView>("all");
  const [filters, setFiltersState] =
    useState<AdminCampaignsFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  /** Any filter change starts back at the first page. */
  const setFilters = useCallback((next: AdminCampaignsFilters) => {
    setFiltersState(next);
    setPage(0);
  }, []);

  /** Switching views also starts back at the first page. */
  const setView = useCallback((next: CampaignsView) => {
    setViewState(next);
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
          .from("campaigns")
          .select(
            "id, slug, name, status, category, funding_goal, deadline, created_at, owner:profiles!campaigns_owner_id_fkey(name)",
            { count: "exact" },
          );
        // Strip the PostgREST filter metacharacters instead of escaping —
        // campaign names never legitimately contain them.
        const q = filters.search.trim().replace(/[%,()]/g, "");
        if (q) {
          query = query.ilike("name", `%${q}%`);
        }
        if (view === "queue") {
          query = query.eq("status", "submitted");
        } else if (filters.statusFilter !== "all") {
          query = query.eq("status", filters.statusFilter);
        }
        if (filters.categoryFilter !== "all") {
          query = query.eq("category", filters.categoryFilter);
        }
        const from = page * CAMPAIGNS_PAGE_SIZE;
        // The review queue works oldest-first; the all view newest-first.
        const { data, count, error } = await query
          .order("created_at", { ascending: view === "queue" })
          .range(from, from + CAMPAIGNS_PAGE_SIZE - 1);
        if (error) throw error;

        const campaigns = data ?? [];
        const reservedById = new Map<string, number>();
        if (campaigns.length > 0) {
          const { data: stats, error: statsError } = await supabase
            .from("campaign_interest_stats")
            .select("campaign_id, reserved_interest_amount")
            .in(
              "campaign_id",
              campaigns.map((c) => c.id),
            );
          if (statsError) throw statsError;
          for (const s of stats ?? []) {
            if (s.campaign_id)
              reservedById.set(
                s.campaign_id,
                Number(s.reserved_interest_amount ?? 0),
              );
          }
        }

        const { count: submittedCount, error: queueError } = await supabase
          .from("campaigns")
          .select("id", { count: "exact", head: true })
          .eq("status", "submitted");
        if (queueError) throw queueError;

        if (!active) return;
        setRows(
          campaigns.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            ownerName: c.owner?.name ?? null,
            status: c.status,
            category: c.category,
            fundingGoal: c.funding_goal,
            deadline: c.deadline,
            createdAt: c.created_at,
            // Reserved interest (no-payment launch), not collected money.
            fundsRaised: reservedById.get(c.id) ?? 0,
            progress:
              Number(c.funding_goal) > 0
                ? Math.round(
                    ((reservedById.get(c.id) ?? 0) / Number(c.funding_goal)) *
                      100,
                  )
                : 0,
          })),
        );
        setTotalCount(count ?? 0);
        setQueueCount(submittedCount ?? 0);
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
  }, [page, view, filters, fetchIndex]);

  return {
    rows,
    totalCount,
    queueCount,
    page,
    setPage,
    view,
    setView,
    filters,
    setFilters,
    loading,
    refresh,
  };
}
