/**
 * Hook for supporter referral data
 * In a real app, this would fetch from an API; here it returns mock data.
 */

import { useMemo } from "react";
import referralData from "@/mock/supporterReferrals.json";
import type { ReferralData } from "../_types/referral.types";

/** Credit rate earned on a referred friend's pledges (1%). */
export const REFERRAL_CREDIT_RATE = 0.01;

export function useReferralData(): ReferralData {
  return useMemo(() => referralData as ReferralData, []);
}
