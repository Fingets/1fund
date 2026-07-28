/**
 * Admin refunds — shared types for the refunds explorer.
 * Status pill class map lives here so the table renders the same idiom as the
 * other admin lists without a shared component.
 */

export const REFUNDS_PAGE_SIZE = 50;

/** Stored refund statuses (mirrors the `refund_status` enum). */
export const REFUND_STATUSES = ["initiated", "completed", "failed"] as const;

export type RefundStatus = (typeof REFUND_STATUSES)[number];

export type RefundStatusFilter = RefundStatus | "all";

export interface AdminRefundRow {
  id: string;
  backerName: string | null;
  campaignName: string | null;
  campaignSlug: string | null;
  txnRef: string | null;
  amount: number;
  status: RefundStatus;
  expectedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

/** Maps status data values to translation keys (values stay untouched). */
export const STATUS_LABEL_KEYS: Record<string, string> = {
  initiated: "initiated",
  completed: "completed",
  failed: "failed",
};

/** Status pill styling — rounded-full px-3 py-1 text-xs idiom. */
export const STATUS_PILL_CLASSES: Record<RefundStatus, string> = {
  initiated: "border-amber-200 bg-amber-50 text-amber-700",
  completed: "border-green-200 bg-green-50 text-green-700",
  failed: "border-red-200 bg-red-50 text-red-600",
};
