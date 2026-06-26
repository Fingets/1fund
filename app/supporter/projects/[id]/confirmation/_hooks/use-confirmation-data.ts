/**
 * Hook for the pledge confirmation page data.
 *
 * Resolves the campaign through the same hybrid Supabase resolver the detail
 * page uses (so confirmations work for any campaign, including created ones),
 * and reads the reward tier the pledge ACTUALLY claimed from the real pledge
 * row (looked up by txn_ref, RLS-scoped to the backer) — so the receipt always
 * matches what was stored, not a re-derived guess.
 */

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useSupporterCampaign } from "../../_hooks/use-supporter-campaign";
import type {
  Project,
  PaymentMethod,
} from "../../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

export interface ConfirmationData {
  project: Project | null;
  amount: number;
  txnId: string;
  matchedTier: RewardTier | null;
  paymentMethod: PaymentMethod;
  loading: boolean;
}

type TierRow = {
  name: string;
  description: string;
  estimated_delivery: string;
  amount_uzs: number;
};

/**
 * Hook to get pledge confirmation data from the route params + the real pledge.
 */
export function useConfirmationData(): ConfirmationData {
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params?.id as string;

  const amount = Number(searchParams.get("amount"));
  const txnId = searchParams.get("txn") ?? "—";
  const paymentMethod: PaymentMethod =
    searchParams.get("method") === "card" ? "card" : "payme";

  const { project, loading } = useSupporterCampaign(projectId);
  const [matchedTier, setMatchedTier] = useState<RewardTier | null>(null);

  useEffect(() => {
    if (!txnId || txnId === "—") return;
    const supabase = createClient();
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("pledges")
        .select(
          "reward_tier:reward_tiers(name, description, estimated_delivery, amount_uzs)",
        )
        .eq("txn_ref", txnId)
        .maybeSingle();
      if (cancelled) return;
      const rt = (data as { reward_tier: TierRow | null } | null)?.reward_tier;
      setMatchedTier(
        rt
          ? {
              id: "",
              name: rt.name,
              amountUZS: Number(rt.amount_uzs),
              description: rt.description,
              estimatedDelivery: rt.estimated_delivery,
            }
          : null,
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [txnId]);

  return { project, amount, txnId, matchedTier, paymentMethod, loading };
}
