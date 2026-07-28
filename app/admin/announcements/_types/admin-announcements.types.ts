/**
 * Admin announcements (broadcast) types
 */

/** Audience argument of the broadcast RPC + the value recorded in the audit log. */
export type BroadcastAudience = "all" | "founders" | "supporters";

/** Head-only counts of active non-admin profiles per audience. */
export interface AudienceEstimates {
  all: number;
  founders: number;
  supporters: number;
}

/** One past broadcast, flattened from an admin_audit_log row's details jsonb. */
export interface BroadcastHistoryRow {
  id: string;
  createdAt: string;
  audience: BroadcastAudience;
  title: string;
  recipients: number;
}

/** History shows only the latest broadcasts — capped, no pagination. */
export const HISTORY_LIMIT = 20;
