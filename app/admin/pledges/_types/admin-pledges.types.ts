/**
 * Admin pledges — shared types for the pledges explorer.
 * Status/fulfillment pill class maps live here so the table and drawer render
 * the same idiom without a shared component. Enum values are data — display
 * goes through the *_LABEL_KEYS maps with raw fallback.
 */

export const PLEDGES_PAGE_SIZE = 50;

/** Stored pledge statuses (mirrors the `pledge_status` enum). */
export const PLEDGE_STATUSES = [
  "pending",
  "authorized",
  "captured",
  "refunded",
  "failed",
  "canceled",
] as const;

export type PledgeStatus = (typeof PLEDGE_STATUSES)[number];

/** Stored fulfillment statuses (mirrors the `reward_fulfillment` enum). */
export const FULFILLMENT_STATUSES = [
  "pending",
  "in_production",
  "shipped",
  "delivered",
] as const;

export type PledgeFulfillmentStatus = (typeof FULFILLMENT_STATUSES)[number];

export interface AdminPledgesFilters {
  /** Matched against txn_ref only (ilike) — backer-name search would need a
   * cross-table `or()` on the embed; kept simple by design. */
  search: string;
  statusFilter: PledgeStatus | "all";
  fulfillmentFilter: PledgeFulfillmentStatus | "all";
}

export interface AdminPledgeRow {
  id: string;
  txnRef: string;
  backerName: string | null;
  campaignName: string | null;
  campaignSlug: string | null;
  tierName: string | null;
  amount: number;
  status: PledgeStatus;
  fulfillment: PledgeFulfillmentStatus;
  pledgedAt: string;
}

/** Maps status data values to translation keys (values stay untouched). */
export const STATUS_LABEL_KEYS: Record<string, string> = {
  pending: "pending",
  authorized: "authorized",
  captured: "captured",
  refunded: "refunded",
  failed: "failed",
  canceled: "canceled",
};

/** Maps fulfillment data values to translation keys. */
export const FULFILLMENT_LABEL_KEYS: Record<string, string> = {
  pending: "pending",
  in_production: "in_production",
  shipped: "shipped",
  delivered: "delivered",
};

/** Status pill styling — rounded-full px-3 py-1 text-xs idiom. */
export const STATUS_PILL_CLASSES: Record<PledgeStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  authorized: "border-green-200 bg-green-50 text-green-700",
  captured: "border-green-200 bg-green-50 text-green-700",
  refunded: "border-border bg-surface text-muted",
  failed: "border-red-200 bg-red-50 text-red-600",
  canceled: "border-red-200 bg-red-50 text-red-600",
};

export const FULFILLMENT_PILL_CLASSES: Record<PledgeFulfillmentStatus, string> =
  {
    pending: "border-border bg-surface text-muted",
    in_production: "border-amber-200 bg-amber-50 text-amber-700",
    shipped: "border-blue-200 bg-blue-50 text-blue-700",
    delivered: "border-green-200 bg-green-50 text-green-700",
  };

/** Lazily fetched 1:1 money rows for the detail drawer. */
export interface PledgeTransactionInfo {
  gateway: string;
  status: string;
  paidAt: string | null;
}

export interface PledgeRefundInfo {
  status: string;
  expectedAt: string | null;
  completedAt: string | null;
}

export interface PledgeDetailExtras {
  transaction: PledgeTransactionInfo | null;
  refund: PledgeRefundInfo | null;
}
