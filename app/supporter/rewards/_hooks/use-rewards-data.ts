/**
 * My Rewards data — the logged-in supporter's active reservations from
 * Supabase (no-payment launch: reservations carry reserved interest, not
 * money).
 *
 * Queries `campaign_reservations` for the current user (RLS
 * reservations_supporter_read scopes to the supporter), joined to the campaign
 * + reserved reward tier, and maps onto the PledgedReward shape the cards
 * expect. Only ACTIVE reservations with a reward tier become reward cards.
 * Refunds don't exist pre-payments — the refunds list stays empty (the section
 * is PAYMENTS_ENABLED-gated in page.tsx).
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { PledgedReward } from "../_types/rewards.types";

const EMPTY_REFUNDS: PledgedReward[] = [];

type ReservationRow = {
  id: string;
  intended_amount: number;
  created_at: string;
  reservation_ref: string;
  campaign: {
    slug: string;
    name: string;
    category: string | null;
    status: string;
  } | null;
  reward_tier: {
    name: string;
    estimated_delivery: string;
    telegram_link: string | null;
  } | null;
};

function toPledgedReward(r: ReservationRow): PledgedReward {
  return {
    id: r.id,
    projectId: r.campaign?.slug,
    projectName: r.campaign?.name ?? "—",
    // Carries the reserved interest amount (intended_amount).
    pledgeAmount: Number(r.intended_amount),
    rewardTier: r.reward_tier?.name ?? "—",
    projectStatus: r.campaign?.status ?? "",
    progress: 0,
    category: r.campaign?.category ?? "",
    pledgeDate: (r.created_at ?? "").slice(0, 10),
    estimatedDelivery: r.reward_tier?.estimated_delivery ?? "",
    // Fulfillment starts only when payments launch — reservations are Pending.
    rewardStatus: "Pending",
    txnId: r.reservation_ref,
    telegramLink: r.reward_tier?.telegram_link ?? undefined,
  };
}

export function useRewardsData(): {
  rewards: PledgedReward[];
  refunds: PledgedReward[];
  loading: boolean;
} {
  const [rewards, setRewards] = useState<PledgedReward[]>([]);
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
        .from("campaign_reservations")
        .select(
          "id, intended_amount, created_at, reservation_ref, campaign:campaigns(slug, name, category, status), reward_tier:reward_tiers(name, estimated_delivery, telegram_link)",
        )
        .eq("supporter_id", user.id)
        .eq("status", "active")
        .not("reward_tier_id", "is", null)
        .order("created_at", { ascending: false });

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
  }, []);

  // No refunds pre-payments — nothing was paid, so nothing can be refunded.
  return { rewards, refunds: EMPTY_REFUNDS, loading };
}
