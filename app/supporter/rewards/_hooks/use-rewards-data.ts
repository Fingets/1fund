/**
 * Hook for the My Rewards page data
 * In a real app, this would fetch from an API
 */

import { useMemo } from "react";
import pledgesData from "@/mock/supporterPledges.json";
import type { PledgedReward } from "../_types/rewards.types";

export function useRewardsData() {
  return useMemo(() => {
    const pledges = pledgesData.pledges as PledgedReward[];
    return {
      // Active pledges with a reward on the way
      rewards: pledges.filter((p) => !p.refundStatus),
      // Pledges to failed campaigns being refunded (4.2)
      refunds: pledges.filter((p) => p.refundStatus),
    };
  }, []);
}
