/**
 * Admin — money operations (A4): settlement, payouts, refunds, fulfillment.
 *
 * All writes are SECURITY DEFINER RPCs (migration 0018) guarded by is_admin()
 * and audit-logged. admin_settle_campaign is the manual, admin-triggered
 * equivalent of the E3 settlement engine: goal met → 'successful' + payout at
 * the platform_settings fee rate; goal missed → 'ended' + a full refund per
 * counted pledge. Reads (pledges/payouts/refunds explorers) live in the
 * feature hooks under the *_admin_read policies.
 */

import { createClient } from "@/utils/supabase/client";

export interface SettleResult {
  outcome: "successful" | "ended";
  gross: number;
  feeRate?: number;
  fee?: number;
  net?: number;
  refundsCreated?: number;
}

/** Settle an active, past-deadline campaign (all-or-nothing bookkeeping). */
export async function settleCampaign(
  campaignId: string,
): Promise<SettleResult> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_settle_campaign", {
    p_campaign_id: campaignId,
  });
  if (error) throw error;
  return data as unknown as SettleResult;
}

/** Advance a payout one step: processing → sent → received. */
export async function advancePayout(payoutId: string) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_advance_payout", {
    p_payout_id: payoutId,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

/** Dispute-path refund for a single pledge (reason required, audited). */
export async function initiateRefund(pledgeId: string, reason: string) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_initiate_refund", {
    p_pledge_id: pledgeId,
    p_reason: reason,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

/** Complete an initiated refund — flips the pledge to 'refunded'. */
export async function completeRefund(refundId: string) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_complete_refund", {
    p_refund_id: refundId,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

export type FulfillmentStatus =
  | "pending"
  | "in_production"
  | "shipped"
  | "delivered";

/** Ops correction for a pledge's reward fulfillment status. */
export async function setPledgeFulfillment(
  pledgeId: string,
  status: FulfillmentStatus,
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_set_pledge_fulfillment", {
    p_pledge_id: pledgeId,
    p_status: status,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}
