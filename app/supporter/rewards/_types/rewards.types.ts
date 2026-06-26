/**
 * My Rewards-specific type definitions
 */

export type RewardStatus =
  | "Pending"
  | "In Production"
  | "Shipped"
  | "Delivered";

export type RefundStatus = "Refund Initiated" | "Refund Completed";

export interface PledgedReward {
  id: string;
  /** Absent when the campaign has no detail page in the mock data */
  projectId?: string;
  projectName: string;
  pledgeAmount: number;
  rewardTier: string;
  projectStatus: string;
  progress: number;
  category: string;
  pledgeDate: string;
  estimatedDelivery: string;
  rewardStatus: RewardStatus;
  txnId: string;
  /** Private Telegram group invite link for the claimed reward tier (if any) */
  telegramLink?: string;
  /** Present only for failed (goal-not-reached) campaigns */
  refundStatus?: RefundStatus;
  refundExpectedDate?: string;
  refundCompletedDate?: string;
}
