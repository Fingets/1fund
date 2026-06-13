/**
 * Support History list — the logged-in supporter's real pledges from Supabase
 * (RLS-scoped to the backer), mapped onto the Transaction shape the table uses.
 *
 * The list covers the table fields (txn ref, campaign, date, amount, tier,
 * status); the detail page (/supporter/history/[txn]) still serves the rich
 * mock payment/documents/contract content, resolved by the same txn_ref.
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { Transaction, TransactionStatus } from "../_types/history.types";

const STATUS_DISPLAY: Record<string, TransactionStatus> = {
  authorized: "Confirmed",
  captured: "Confirmed",
  refunded: "Refunded",
  failed: "Failed",
  canceled: "Failed",
  pending: "Pending",
};

type Row = {
  txn_ref: string;
  amount: number;
  pledged_at: string;
  status: string;
  campaign: { name: string } | null;
  reward_tier: { name: string } | null;
};

export function useHistoryData(): {
  transactions: Transaction[];
  loading: boolean;
} {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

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
        .from("pledges")
        .select(
          "txn_ref, amount, pledged_at, status, campaign:campaigns(name), reward_tier:reward_tiers(name)",
        )
        .eq("backer_id", user.id)
        .order("pledged_at", { ascending: false });

      const txns: Transaction[] = ((data ?? []) as unknown as Row[]).map((p) => ({
        transactionId: p.txn_ref,
        projectName: p.campaign?.name ?? "—",
        date: (p.pledged_at ?? "").slice(0, 10),
        amount: Number(p.amount),
        fundingType: "reward",
        rewardTier: p.reward_tier?.name ?? undefined,
        status: STATUS_DISPLAY[p.status] ?? "Confirmed",
        // Detail-only fields (rendered on /supporter/history/[txn], still mock):
        payment: {
          method: "",
          transactionRef: null,
          paidAt: null,
          receiptUrl: null,
        },
        documents: [],
        contract: { contractId: "", signedAt: null, status: "draft", url: null },
      }));

      if (active) {
        setTransactions(txns);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { transactions, loading };
}
