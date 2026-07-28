/**
 * Admin refunds list — one server page of 50 refunds per fetch.
 *
 * refunds rows are admin-readable under the refunds_admin_read policy, so the
 * browser client queries them directly (status filter + `.range()` pagination
 * with an exact count, newest first) and embeds the pledge with its backer
 * and campaign in the same select. Completing a refund goes through the
 * admin_complete_refund RPC (services/admin-money-service), which flips the
 * pledge to 'refunded' and releases the reward slot on live campaigns.
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { completeRefund } from "@/services/admin-money-service";
import {
  REFUNDS_PAGE_SIZE,
  type AdminRefundRow,
  type RefundStatusFilter,
} from "../_types/admin-refunds.types";

export function useAdminRefundsData() {
  const t = useTranslations("adminRefunds");
  // Latest `t` for the fetch effect without making it a reactive dependency —
  // next-intl's t is not guaranteed stable across renders (see hooks/use-kyc.ts).
  const tRef = useRef(t);
  tRef.current = t;
  const [rows, setRows] = useState<AdminRefundRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilterState] =
    useState<RefundStatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  /** Any filter change starts back at the first page. */
  const setStatusFilter = useCallback((next: RefundStatusFilter) => {
    setStatusFilterState(next);
    setPage(0);
  }, []);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  /** Complete an initiated refund — the RPC flips the pledge to 'refunded'. */
  const complete = useCallback(
    async (refundId: string) => {
      await completeRefund(refundId);
      toast.success(tRef.current("toasts.completed"));
      refresh();
    },
    [refresh],
  );

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    setLoading(true);
    (async () => {
      try {
        let query = supabase
          .from("refunds")
          .select(
            "id, pledge_id, transaction_id, amount, status, expected_at, completed_at, created_at, pledge:pledges!refunds_pledge_id_fkey(txn_ref, amount, backer:profiles!pledges_backer_id_fkey(name), campaign:campaigns!pledges_campaign_id_fkey(name, slug))",
            { count: "exact" },
          );
        if (statusFilter !== "all") {
          query = query.eq("status", statusFilter);
        }
        const from = page * REFUNDS_PAGE_SIZE;
        const { data, count, error } = await query
          .order("created_at", { ascending: false })
          .range(from, from + REFUNDS_PAGE_SIZE - 1);
        if (error) throw error;

        if (!active) return;
        setRows(
          (data ?? []).map((r) => ({
            id: r.id,
            backerName: r.pledge?.backer?.name ?? null,
            campaignName: r.pledge?.campaign?.name ?? null,
            campaignSlug: r.pledge?.campaign?.slug ?? null,
            txnRef: r.pledge?.txn_ref ?? null,
            amount: r.amount,
            status: r.status,
            expectedAt: r.expected_at,
            completedAt: r.completed_at,
            createdAt: r.created_at,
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
  }, [page, statusFilter, fetchIndex]);

  return {
    rows,
    totalCount,
    page,
    setPage,
    statusFilter,
    setStatusFilter,
    loading,
    refresh,
    complete,
  };
}
