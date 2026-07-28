/**
 * Hook for the reservation confirmation page data.
 *
 * Resolves the campaign through the same hybrid Supabase resolver the detail
 * page uses (so confirmations work for any campaign, including created ones),
 * and reads the reserved amount + reward tier from the real reservation row
 * (looked up by reservation_ref, RLS-scoped to the supporter) — so the
 * confirmation always matches what was stored, not a re-derived guess.
 * No payment is taken in this flow; there is deliberately no payment method
 * or transaction concept here.
 */

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useSupporterCampaign } from "../../_hooks/use-supporter-campaign";
import type { Project } from "../../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

export interface ConfirmationData {
  project: Project | null;
  amount: number;
  reservationRef: string;
  matchedTier: RewardTier | null;
  loading: boolean;
}

type ReservationRow = {
  intended_amount: number;
  reward_tier: {
    name: string;
    description: string;
    estimated_delivery: string;
    amount_uzs: number;
  } | null;
};

/**
 * Hook to get reservation confirmation data from the route params + the real
 * reservation row.
 */
export function useConfirmationData(): ConfirmationData {
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params?.id as string;

  const fallbackAmount = Number(searchParams.get("amount"));
  const reservationRef = searchParams.get("reservation") ?? "—";

  const { project, loading } = useSupporterCampaign(projectId);
  const [amount, setAmount] = useState<number>(fallbackAmount);
  const [matchedTier, setMatchedTier] = useState<RewardTier | null>(null);

  useEffect(() => {
    if (!reservationRef || reservationRef === "—") return;
    const supabase = createClient();
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("campaign_reservations")
        .select(
          "intended_amount, reward_tier:reward_tiers(name, description, estimated_delivery, amount_uzs)",
        )
        .eq("reservation_ref", reservationRef)
        .maybeSingle();
      if (cancelled) return;
      const row = data as ReservationRow | null;
      if (row) setAmount(Number(row.intended_amount));
      const rt = row?.reward_tier;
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
  }, [reservationRef]);

  return { project, amount, reservationRef, matchedTier, loading };
}
