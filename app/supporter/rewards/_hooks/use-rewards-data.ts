/**
 * My Rewards data — the logged-in supporter's real pledges from Supabase.
 *
 * Queries `pledges` for the current user (RLS already scopes to the backer),
 * joined to the campaign + claimed reward tier + any refund, and maps onto the
 * PledgedReward shape the cards expect. Rewards = pledges with no refund;
 * refunds = pledges to failed campaigns (a refund row exists).
 */

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type {
  PledgedReward,
  RewardStatus,
  RefundStatus,
} from "../_types/rewards.types";

const FULFILL_DISPLAY: Record<string, RewardStatus> = {
  pending: "Pending",
  in_production: "In Production",
  shipped: "Shipped",
  delivered: "Delivered",
};
const REFUND_DISPLAY: Record<string, RefundStatus> = {
  initiated: "Refund Initiated",
  completed: "Refund Completed",
};

type PledgeRow = {
  id: string;
  amount: number;
  pledged_at: string;
  reward_fulfillment_status: string;
  txn_ref: string;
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
  refund: {
    status: string;
    expected_at: string | null;
    completed_at: string | null;
  }[];
};

function toPledgedReward(p: PledgeRow): PledgedReward {
  const refund = p.refund?.[0];
  return {
    id: p.id,
    projectId: p.campaign?.slug,
    projectName: p.campaign?.name ?? "—",
    pledgeAmount: Number(p.amount),
    rewardTier: p.reward_tier?.name ?? "—",
    projectStatus: p.campaign?.status ?? "",
    progress: 0,
    category: p.campaign?.category ?? "",
    pledgeDate: (p.pledged_at ?? "").slice(0, 10),
    estimatedDelivery: p.reward_tier?.estimated_delivery ?? "",
    rewardStatus: FULFILL_DISPLAY[p.reward_fulfillment_status] ?? "Pending",
    txnId: p.txn_ref,
    telegramLink: p.reward_tier?.telegram_link ?? undefined,
    ...(refund
      ? {
          refundStatus: REFUND_DISPLAY[refund.status],
          refundExpectedDate: refund.expected_at ?? undefined,
          refundCompletedDate: refund.completed_at ?? undefined,
        }
      : {}),
  };
}

export function useRewardsData(): {
  rewards: PledgedReward[];
  refunds: PledgedReward[];
  loading: boolean;
} {
  const [rewards, setRewards] = useState<PledgedReward[]>([]);
  const [refunds, setRefunds] = useState<PledgedReward[]>([]);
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
          "id, amount, pledged_at, reward_fulfillment_status, txn_ref, campaign:campaigns(slug, name, category, status), reward_tier:reward_tiers(name, estimated_delivery, telegram_link), refund:refunds(status, expected_at, completed_at)",
        )
        .eq("backer_id", user.id)
        .order("pledged_at", { ascending: false });

      const mapped = ((data ?? []) as unknown as PledgeRow[]).map(
        toPledgedReward,
      );
      if (active) {
        setRewards(mapped.filter((r) => !r.refundStatus));
        setRefunds(mapped.filter((r) => r.refundStatus));
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { rewards, refunds, loading };
}
