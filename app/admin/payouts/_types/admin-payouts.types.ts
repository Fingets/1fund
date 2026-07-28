/**
 * Admin payouts — shared types for the settlement queue + payout pipeline.
 * Pill class maps live here so both tables render the same idiom without a
 * shared component (mirrors admin-campaigns.types.ts).
 */

/**
 * Mirrors the `payout_status` enum. 'ended' exists in the enum but is never
 * produced by the settlement RPC — the pipeline only ever renders the first
 * three; unknown values fall back to a neutral pill.
 */
export const PAYOUT_STATUSES = [
  "processing",
  "sent",
  "received",
  "ended",
] as const;

export type PayoutStatus = (typeof PAYOUT_STATUSES)[number];

/** An active campaign past its deadline, waiting for manual settlement. */
export interface SettleQueueRow {
  id: string;
  slug: string;
  name: string;
  ownerName: string | null;
  fundingGoal: number;
  deadline: string;
  fundsRaised: number;
  backersCount: number;
  /** All-or-nothing preview: raised >= goal → payout, else refund fan-out. */
  willSucceed: boolean;
}

/** A payouts row with its campaign/creator embeds flattened. */
export interface AdminPayoutRow {
  id: string;
  campaignName: string | null;
  campaignSlug: string | null;
  creatorName: string | null;
  grossAmount: number;
  /** Fraction (e.g. 0.05), not a percentage. */
  platformFeeRate: number;
  platformFeeAmount: number;
  netAmount: number;
  status: PayoutStatus;
  settledAt: string | null;
  sentAt: string | null;
  receivedAt: string | null;
}

/** Maps status data values to translation keys (values stay untouched). */
export const PAYOUT_STATUS_LABEL_KEYS: Record<string, string> = {
  processing: "processing",
  sent: "sent",
  received: "received",
};

/** Status pill styling — rounded-full px-3 py-1 text-xs idiom. */
export const PAYOUT_STATUS_PILL_CLASSES: Record<string, string> = {
  processing: "border-amber-200 bg-amber-50 text-amber-700",
  sent: "border-[var(--accent)]/30 bg-[var(--accent)]/10 text-accent",
  received: "border-green-200 bg-green-50 text-green-700",
};

/** Fallback pill for enum values the pipeline never produces ('ended'). */
export const PAYOUT_STATUS_PILL_FALLBACK =
  "border-border bg-surface text-muted";

/** Settlement-outcome preview pills on the queue's raised column. */
export const WILL_SUCCEED_PILL_CLASSES =
  "border-green-200 bg-green-50 text-green-700";
export const WILL_REFUND_PILL_CLASSES =
  "border-amber-200 bg-amber-50 text-amber-700";
