/**
 * Admin — campaign moderation, platform settings, testimonials curation (A3).
 *
 * Moderation writes go through SECURITY DEFINER RPCs (migration 0017) that
 * verify is_admin(), enforce the legal-transition matrix, notify the owner,
 * and append to admin_audit_log. Testimonials are the one plain-RLS admin
 * write surface (testimonials_admin_all) — no invariants, direct table CRUD.
 */

import { createClient } from "@/utils/supabase/client";

/** Moderation transitions (settlement transitions live in A4's settle RPC). */
export type ModerationStatus = "active" | "draft" | "cancelled";

/**
 * approve: submitted→active · send back: submitted→draft (reason required) ·
 * takedown: active→cancelled (reason required) · reinstate: cancelled→active.
 */
export async function setCampaignStatus(
  campaignId: string,
  newStatus: ModerationStatus,
  reason?: string,
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_set_campaign_status", {
    p_campaign_id: campaignId,
    p_new_status: newStatus,
    ...(reason !== undefined ? { p_reason: reason } : {}),
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

/** Delete an abusive campaign update; a content snapshot lands in the audit log. */
export async function deleteCampaignUpdate(updateId: string, reason: string) {
  const supabase = createClient();
  const { error } = await supabase.rpc("admin_delete_campaign_update", {
    p_update_id: updateId,
    p_reason: reason,
  });
  if (error) throw error;
}

export type PlatformSettingKey = "review_gate_enabled" | "platform_fee_rate";

/** Whitelisted platform settings (value shape validated in the RPC). */
export async function updateSetting(
  key: PlatformSettingKey,
  value: boolean | number,
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_update_setting", {
    p_key: key,
    p_value: value,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

export interface TestimonialInput {
  name: string;
  role: "Supporter" | "Creator";
  location?: string | null;
  project_supported: string;
  feedback: string;
  pledge_amount?: number | null;
  reward_tier?: string | null;
  funds_raised?: number | null;
  sort_order?: number;
  published?: boolean;
}

export async function createTestimonial(input: TestimonialInput) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTestimonial(
  id: string,
  patch: Partial<TestimonialInput>,
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTestimonial(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) throw error;
}
