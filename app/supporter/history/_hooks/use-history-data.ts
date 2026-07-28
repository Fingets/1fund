/**
 * Support History list — the logged-in supporter's reservations from Supabase
 * (campaign_reservations, RLS-scoped via reservations_supporter_read), mapped
 * onto the Transaction shape the table uses. No-payment launch: rows are
 * reserved interest, not money movements.
 *
 * Exposes `refresh` so the cancel-reservation row action can re-fetch the list.
 */

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { Transaction, TransactionStatus } from "../_types/history.types";

// Display-only mapping of the reservation_status data values.
const STATUS_DISPLAY: Record<string, TransactionStatus> = {
  active: "Active",
  cancelled: "Cancelled",
};

type Row = {
  id: string;
  reservation_ref: string;
  intended_amount: number;
  created_at: string;
  status: string;
  campaign: { name: string; slug: string } | null;
  reward_tier: { name: string } | null;
};

export function useHistoryData(): {
  transactions: Transaction[];
  loading: boolean;
  refresh: () => void;
} {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchIndex, setFetchIndex] = useState(0);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("campaign_reservations")
        .select(
          "id, reservation_ref, intended_amount, created_at, status, campaign:campaigns(name, slug), reward_tier:reward_tiers(name)",
        )
        .eq("supporter_id", user.id)
        .order("created_at", { ascending: false });

      const txns: Transaction[] = ((data ?? []) as unknown as Row[]).map(
        (r) => ({
          reservationId: r.id,
          transactionId: r.reservation_ref,
          projectName: r.campaign?.name ?? "—",
          projectSlug: r.campaign?.slug,
          date: (r.created_at ?? "").slice(0, 10),
          amount: Number(r.intended_amount),
          fundingType: "reward",
          rewardTier: r.reward_tier?.name ?? undefined,
          status: STATUS_DISPLAY[r.status] ?? "Active",
          // Detail-only fields (the PAYMENTS_ENABLED-gated mock detail page):
          payment: {
            method: "",
            transactionRef: null,
            paidAt: null,
            receiptUrl: null,
          },
          documents: [],
          contract: {
            contractId: "",
            signedAt: null,
            status: "draft",
            url: null,
          },
        }),
      );

      if (active) {
        setTransactions(txns);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchIndex]);

  return { transactions, loading, refresh };
}
