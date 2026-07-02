/**
 * Admin KYC queue — one server-side page of 50 per fetch.
 *
 * Reads kyc_verifications (+ the applicant profile via the profile_id FK)
 * with the browser client — the kyc_admin_read RLS policy opens the table to
 * the signed-in admin — plus three cheap head-count queries for the tab
 * badges. Decisions go through the admin_review_kyc SECURITY DEFINER RPC
 * (services/admin-users-service) and then refetch, since a decision changes
 * which tab the row belongs to.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { reviewKyc, type KycDecision } from "@/services/admin-users-service";
import {
  EMPTY_TAB_COUNTS,
  KYC_PAGE_SIZE,
  type KycQueueRow,
  type KycQueueTab,
  type KycTabCounts,
} from "../_types/admin-kyc.types";

const QUEUE_COLUMNS =
  "id, profile_id, status, documents_submitted, identity_verified, address_verified, submitted_at, verified_at, rejected_reason, profiles(name, username, role, avatar_url, created_at)";

/** Supabase errors are plain objects, not Error instances — read .message safely. */
export function toErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (
    e &&
    typeof e === "object" &&
    "message" in e &&
    typeof (e as { message: unknown }).message === "string"
  ) {
    return (e as { message: string }).message;
  }
  return String(e);
}

export function useKycQueueData() {
  const t = useTranslations("adminKyc");
  // Latest `t` for use inside the fetch effect without making it a reactive
  // dependency (next-intl's t is not guaranteed stable across renders).
  // Synced in an effect — writing a ref during render trips react-hooks/refs.
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });

  const [tab, setTabState] = useState<KycQueueTab>("pending");
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<KycQueueRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [tabCounts, setTabCounts] = useState<KycTabCounts>(EMPTY_TAB_COUNTS);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // `loading` starts true and is re-armed by the event-side setters below
  // (setTab / setPage / refresh / applyDecision) rather than in the effect —
  // setState synchronously inside an effect trips react-hooks/set-state-in-effect.
  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      let pageQuery = supabase
        .from("kyc_verifications")
        .select(QUEUE_COLUMNS, { count: "exact" })
        .eq("status", tab);
      if (tab === "pending") {
        pageQuery = pageQuery.eq("documents_submitted", true);
      }
      const from = page * KYC_PAGE_SIZE;

      const countFor = (status: KycQueueTab) => {
        let query = supabase
          .from("kyc_verifications")
          .select("id", { count: "exact", head: true })
          .eq("status", status);
        if (status === "pending") query = query.eq("documents_submitted", true);
        return query;
      };

      const [pageRes, pendingRes, verifiedRes, rejectedRes] = await Promise.all(
        [
          pageQuery
            .order("submitted_at", { ascending: true, nullsFirst: false })
            .range(from, from + KYC_PAGE_SIZE - 1),
          countFor("pending"),
          countFor("verified"),
          countFor("rejected"),
        ],
      );
      if (!active) return;

      setTabCounts({
        pending: pendingRes.count ?? 0,
        verified: verifiedRes.count ?? 0,
        rejected: rejectedRes.count ?? 0,
      });

      if (pageRes.error) {
        toast.error(tRef.current("toasts.loadFailed"));
        setRows([]);
        setTotalCount(0);
        setLoading(false);
        return;
      }

      const data = (pageRes.data ?? []) as unknown as KycQueueRow[];
      const count = pageRes.count ?? 0;

      // A decision (or another admin) can empty the current page — step back
      // to the last real page and let the refetch fill it in.
      if (data.length === 0 && count > 0 && page > 0) {
        setPage(Math.max(0, Math.ceil(count / KYC_PAGE_SIZE) - 1));
        return;
      }

      setRows(data);
      setTotalCount(count);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [tab, page, refreshKey]);

  /** Switching tabs restarts from the first page. */
  const setTab = useCallback((next: KycQueueTab) => {
    setLoading(true);
    setTabState(next);
    setPage(0);
  }, []);

  const changePage = useCallback((next: number) => {
    setLoading(true);
    setPage(next);
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  }, []);

  /**
   * Approve or reject via the admin RPC, then refetch (decisions change tab
   * membership). Throws on failure — the caller owns the toasts.
   */
  const applyDecision = useCallback(
    async (profileId: string, decision: KycDecision, reason?: string) => {
      await reviewKyc(profileId, decision, reason);
      setLoading(true);
      setRefreshKey((k) => k + 1);
    },
    [],
  );

  return {
    rows,
    totalCount,
    tabCounts,
    tab,
    setTab,
    page,
    setPage: changePage,
    loading,
    refresh,
    applyDecision,
  };
}
