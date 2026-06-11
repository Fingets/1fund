/**
 * Referral feature types (6.7)
 */

export type ReferralStatus = "Credited" | "Pending";

export interface Referral {
  id: string;
  name: string;
  joinedDate: string;
  /** What the referred friend has pledged so far (UZS) */
  pledgedUZS: number;
  /** Your 1% credit from their pledges (UZS) */
  creditUZS: number;
  status: ReferralStatus;
}

export interface ReferralData {
  referralCode: string;
  referralsCount: number;
  creditEarnedUZS: number;
  pendingCreditUZS: number;
  referrals: Referral[];
}
