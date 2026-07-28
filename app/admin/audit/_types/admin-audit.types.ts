/**
 * Admin audit log — shared types for the read-only audit viewer.
 * Rows are written ONLY by SECURITY DEFINER admin RPCs; the client reads them
 * under the audit_admin_read RLS policy.
 */

import type { Json } from "@/types/database.types";

export const AUDIT_PAGE_SIZE = 50;

/** Action values the admin RPCs write today (new ones must never break UI). */
export const AUDIT_ACTIONS = [
  "review_kyc",
  "set_user_status",
  "set_campaign_status",
  "update_setting",
  "delete_campaign_update",
  "settle_campaign",
  "advance_payout",
  "initiate_refund",
  "complete_refund",
  "set_pledge_fulfillment",
  "broadcast_notification",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** Maps action data values to translation keys (values stay untouched). */
export const ACTION_LABEL_KEYS: Record<string, string> = {
  review_kyc: "review_kyc",
  set_user_status: "set_user_status",
  set_campaign_status: "set_campaign_status",
  update_setting: "update_setting",
  delete_campaign_update: "delete_campaign_update",
  settle_campaign: "settle_campaign",
  advance_payout: "advance_payout",
  initiate_refund: "initiate_refund",
  complete_refund: "complete_refund",
  set_pledge_fulfillment: "set_pledge_fulfillment",
  broadcast_notification: "broadcast_notification",
};

export interface AdminAuditFilters {
  actionFilter: AuditAction | "all";
  /** ISO date (yyyy-mm-dd) or "" when unset. */
  from: string;
  /** ISO date (yyyy-mm-dd) or "" when unset. */
  to: string;
}

export interface AuditLogRow {
  id: string;
  adminName: string | null;
  action: string;
  targetTable: string | null;
  targetId: string | null;
  details: Json;
  createdAt: string;
}
