/**
 * My Rewards data — the logged-in supporter's active reservations from
 * Supabase (no-payment launch: reservations carry reserved interest, not
 * money).
 *
 * Queries the relationship-scoped reservation display projection and maps it
 * onto the PledgedReward shape the cards expect. Only ACTIVE reservations with
 * a reward tier become reward cards.
 * Refunds don't exist pre-payments — the refunds list stays empty (the section
 * is PAYMENTS_ENABLED-gated in page.tsx).
 */

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { PledgedReward } from "../_types/rewards.types";

const EMPTY_REFUNDS: PledgedReward[] = [];

type ReservationRow = {
  reservation_id: string;
  intended_amount: number;
  reservation_created_at: string;
  reservation_ref: string;
  campaign_slug: string;
  campaign_name: string;
  campaign_category: string | null;
  campaign_status: string;
  reward_tier_name: string | null;
  reward_tier_estimated_delivery: string | null;
};

function toPledgedReward(r: ReservationRow): PledgedReward {
  return {
    id: r.reservation_id,
    projectId: r.campaign_slug,
    projectName: r.campaign_name,
    // Carries the reserved interest amount (intended_amount).
    pledgeAmount: Number(r.intended_amount),
    rewardTier: r.reward_tier_name ?? "—",
    projectStatus: r.campaign_status,
    progress: 0,
    category: r.campaign_category ?? "",
    pledgeDate: (r.reservation_created_at ?? "").slice(0, 10),
    estimatedDelivery: r.reward_tier_estimated_delivery ?? "",
    // Fulfillment starts only when payments launch — reservations are Pending.
    rewardStatus: "Pending",
    txnId: r.reservation_ref,
  };
}

export function useRewardsData(): {
  rewards: PledgedReward[];
  refunds: PledgedReward[];
  loading: boolean;
  error: boolean;
  refresh: () => void;
} {
  const [rewards, setRewards] = useState<PledgedReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [fetchIndex, setFetchIndex] = useState(0);

  const refresh = useCallback(() => setFetchIndex((i) => i + 1), []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    (async () => {
      if (active) setError(false);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setLoading(false);
        return;
      }
      const { data, error: err } = await supabase
        .from("supporter_reservation_display")
        .select(
          "reservation_id, intended_amount, reservation_created_at, reservation_ref, campaign_slug, campaign_name, campaign_category, campaign_status, reward_tier_name, reward_tier_estimated_delivery",
        )
        .eq("reservation_status", "active")
        .not("reward_tier_id", "is", null)
        .order("reservation_created_at", { ascending: false });
      // A failed read is not "no rewards" — surface it distinctly.
      if (err) {
        if (active) {
          setError(true);
          setLoading(false);
        }
        return;
      }

      const mapped = ((data ?? []) as unknown as ReservationRow[]).map(
        toPledgedReward,
      );
      if (active) {
        setRewards(mapped);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchIndex]);

  // No refunds pre-payments — nothing was paid, so nothing can be refunded.
  return { rewards, refunds: EMPTY_REFUNDS, loading, error, refresh };
}
