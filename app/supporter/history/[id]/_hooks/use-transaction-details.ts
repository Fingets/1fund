/**
 * Detail row for one support-history entry.
 *
 * Reads real Neon data — this replaces the old mock/pledgeHistory.json
 * lookup that shipped with the reservation-era build. Two record kinds share
 * this page, matched by the reference the history list links with:
 *   RSV-… -> a campaign_reservations row (no money; the no-payment flow)
 *   TXN-… -> a pledges row plus its Xazna transaction (a real payment)
 * RLS scopes both reads to the signed-in supporter, so an id alone never
 * exposes someone else's record.
 */

import { useEffect, useState } from "react";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { createClient } from "@/utils/backend/client";
import type { Transaction } from "../../_types/history.types";

interface TransactionDetailsResult {
  transaction: Transaction | null;
  loading: boolean;
  error: boolean;
}

const EMPTY = {
  documents: [],
  contract: {
    contractId: "",
    signedAt: null,
    status: "draft" as const,
    url: null,
  },
};

export function useTransactionDetails(
  transactionId: string,
): TransactionDetailsResult {
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const backend = createClient();

    (async () => {
      setLoading(true);
      setError(false);
      try {
        const isPayment = transactionId.startsWith("TXN-");

        if (isPayment) {
          // Payment history has not yet received the reservation-style
          // immutable projection. Keep this branch dormant until the payment
          // launch work adds that boundary.
          if (!PAYMENTS_ENABLED) {
            setTransaction(null);
            return;
          }
          const {
            data: { user },
          } = await backend.auth.getUser();
          if (!user) {
            setTransaction(null);
            return;
          }
          const { data, error: err } = await backend
            .from("pledges")
            .select(
              "id, txn_ref, amount, status, pledged_at, campaigns(name, slug), reward_tiers(name), transactions(gateway, gateway_ref, paid_at, receipt_url)",
            )
            .eq("txn_ref", transactionId)
            .eq("backer_id", user.id)
            .maybeSingle();
          if (err) throw err;
          if (cancelled) return;

          if (!data) {
            setTransaction(null);
          } else {
            const campaign = data.campaigns as {
              name: string;
              slug: string;
            } | null;
            const tier = data.reward_tiers as { name: string } | null;
            const txn = data.transactions as {
              gateway: string;
              gateway_ref: string | null;
              paid_at: string | null;
              receipt_url: string | null;
            } | null;

            setTransaction({
              reservationId: "",
              transactionId: data.txn_ref,
              projectName: campaign?.name ?? "",
              projectSlug: campaign?.slug,
              date: data.pledged_at,
              amount: Number(data.amount),
              fundingType: "reward",
              rewardTier: tier?.name,
              status:
                data.status === "refunded"
                  ? "Refunded"
                  : data.status === "captured"
                    ? "Confirmed"
                    : "Pending",
              payment: {
                method:
                  txn?.gateway === "xazna" ? "Xazna" : (txn?.gateway ?? ""),
                transactionRef: txn?.gateway_ref ?? null,
                paidAt: txn?.paid_at ?? null,
                receiptUrl: txn?.receipt_url ?? null,
              },
              ...EMPTY,
            });
          }
        } else {
          const { data, error: err } = await backend
            .from("supporter_reservation_display")
            .select(
              "reservation_id, reservation_ref, intended_amount, reservation_status, reservation_created_at, campaign_name, campaign_slug, reward_tier_name",
            )
            .eq("reservation_ref", transactionId)
            .maybeSingle();
          if (err) throw err;
          if (cancelled) return;

          if (!data) {
            setTransaction(null);
          } else {
            setTransaction({
              reservationId: data.reservation_id ?? "",
              transactionId: data.reservation_ref ?? transactionId,
              projectName: data.campaign_name ?? "",
              projectSlug: data.campaign_slug ?? undefined,
              date: data.reservation_created_at ?? "",
              amount: Number(data.intended_amount),
              fundingType: "reward",
              rewardTier: data.reward_tier_name ?? undefined,
              status:
                data.reservation_status === "active" ? "Active" : "Cancelled",
              // No money is taken on the reservation path.
              payment: {
                method: "",
                transactionRef: null,
                paidAt: null,
                receiptUrl: null,
              },
              ...EMPTY,
            });
          }
        }
      } catch {
        if (!cancelled) {
          setTransaction(null);
          setError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [transactionId]);

  return { transaction, loading, error };
}
