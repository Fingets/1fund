/**
 * Support History list — the logged-in supporter's reservations from Neon
 * through the reservation-owner display projection, mapped onto the
 * Transaction shape the table uses. No-payment launch: rows are reserved
 * interest, not money movements.
 *
 * Exposes `refresh` so the cancel-reservation row action can re-fetch the list.
 */

import { useCallback, useEffect, useState } from "react";
import { getMyPayments } from "@/services/payment-history-service";
import { createClient } from "@/utils/backend/client";
import type { Transaction, TransactionStatus } from "../_types/history.types";

// Display-only mapping of the reservation_status data values.
const STATUS_DISPLAY: Record<string, TransactionStatus> = {
  active: "Active",
  cancelled: "Cancelled",
};

type Row = {
  reservation_id: string;
  reservation_ref: string;
  intended_amount: number;
  reservation_created_at: string;
  reservation_status: string;
  campaign_name: string;
  campaign_slug: string;
  reward_tier_name: string | null;
};

export function useHistoryData(): {
  transactions: Transaction[];
  loading: boolean;
  error: boolean;
  refresh: () => void;
} {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [fetchIndex, setFetchIndex] = useState(0);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    const backend = createClient();
    let active = true;
    (async () => {
      if (active) setError(false);
      const {
        data: { user },
      } = await backend.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }
      const { data, error: err } = await backend
        .from("supporter_reservation_display")
        .select(
          "reservation_id, reservation_ref, intended_amount, reservation_created_at, reservation_status, campaign_name, campaign_slug, reward_tier_name",
        )
        .order("reservation_created_at", { ascending: false });
      // A failed read is not an empty history — surface it distinctly.
      if (err) {
        if (active) {
          setError(true);
          setLoading(false);
        }
        return;
      }

      const txns: Transaction[] = ((data ?? []) as unknown as Row[]).map(
        (r) => ({
          reservationId: r.reservation_id,
          transactionId: r.reservation_ref,
          projectName: r.campaign_name,
          projectSlug: r.campaign_slug,
          date: (r.reservation_created_at ?? "").slice(0, 10),
          amount: Number(r.intended_amount),
          fundingType: "reward",
          rewardTier: r.reward_tier_name ?? undefined,
          status: STATUS_DISPLAY[r.reservation_status] ?? "Active",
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

      try {
        const paid = await getMyPayments();
        for (const r of paid) {
          if (!r.pledges) continue;
          txns.push({
            reservationId: "",
            transactionId: r.pledges.txn_ref,
            projectName: r.description ?? "",
            projectSlug: r.campaigns?.slug,
            date: r.paid_at ?? "",
            amount: Number(r.amount_minor) / 100,
            fundingType: "reward",
            rewardTier: r.pledges.reward_tiers?.name,
            status: r.pledges.status === "refunded" ? "Refunded" : "Confirmed",
            payment: {
              method: "Xazna",
              transactionRef: r.xazna_transaction_id,
              paidAt: r.paid_at,
              receiptUrl: null,
            },
            documents: [],
            contract: {
              contractId: "",
              signedAt: null,
              status: "draft",
              url: null,
            },
          });
        }
      } catch {
        if (active) {
          setError(true);
          setLoading(false);
        }
        return;
      }
      txns.sort((a, b) => b.date.localeCompare(a.date));
      if (active) {
        setTransactions(txns);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchIndex]);

  return { transactions, loading, error, refresh };
}
