/**
 * Admin — user management + KYC review (A2).
 *
 * All writes go through SECURITY DEFINER RPCs (migration 0015) that verify
 * is_admin() and append to admin_audit_log; the client never needs elevated
 * keys. Reads (user lists, KYC queues) live in the feature hooks — the
 * kyc_admin_read / pledges_admin_read policies open those tables to admins.
 */

import { createClient } from "@/utils/supabase/client";

export type KycDecision = "verified" | "rejected";
export type AccountStatus = "active" | "suspended";

/** Approve or reject a user's KYC request (reason required when rejecting). */
export async function reviewKyc(
  profileId: string,
  decision: KycDecision,
  reason?: string,
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_review_kyc", {
    p_profile_id: profileId,
    p_decision: decision,
    ...(reason !== undefined ? { p_reason: reason } : {}),
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

/** Suspend or reactivate an account. */
export async function setAccountStatus(
  profileId: string,
  status: AccountStatus,
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_set_user_status", {
    p_profile_id: profileId,
    p_status: status,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

/** Emails live in auth.users (not client-readable) — admin-only lookup. */
export async function getUserEmails(
  profileIds: string[],
): Promise<Map<string, string>> {
  if (profileIds.length === 0) return new Map();
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_user_emails", {
    p_profile_ids: profileIds,
  });
  if (error) throw error;
  return new Map(
    (data ?? []).map((r: { profile_id: string; email: string }) => [
      r.profile_id,
      r.email,
    ]),
  );
}
