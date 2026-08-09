/**
 * Admin — campaign moderation, platform settings, testimonials curation (A3).
 *
 * Moderation writes go through SECURITY DEFINER RPCs (migration 0017) that
 * verify is_admin(), enforce the legal-transition matrix, notify the owner,
 * and append to admin_audit_log. Testimonials are the one plain-RLS admin
 * write surface (testimonials_admin_all) — no invariants, direct table CRUD.
 */

import { createClient } from "@/utils/supabase/client";
import { revalidatePublicCampaignSurfaces } from "@/app/_actions/revalidate-public";
import { sendModerationDecisionEmail } from "@/app/_actions/send-emails";

/** Moderation transitions (settlement transitions live in A4's settle RPC). */
export type ModerationStatus = "active" | "draft" | "cancelled";

/**
 * approve: submitted→active · send back: submitted→draft (reason required) ·
 * takedown: active→cancelled (reason required) · reinstate: cancelled→active.
 *
 * Activating requires the campaign's Telegram invite link (migration 0037):
 * pass it on first approval; a reinstate reuses the stored one unless a
 * replacement is supplied. The RPC stores the link and flips the status in one
 * transaction, so a campaign cannot go live without a channel.
 */
export async function setCampaignStatus(
  campaignId: string,
  newStatus: ModerationStatus,
  reason?: string,
  telegramLink?: string,
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_set_campaign_status", {
    p_campaign_id: campaignId,
    p_new_status: newStatus,
    ...(reason !== undefined ? { p_reason: reason } : {}),
    ...(telegramLink !== undefined ? { p_telegram_link: telegramLink } : {}),
  });
  if (error) throw error;
  // Purge the cached public surfaces so the transition (especially a
  // takedown) is visible on the next request (ADR-020). Await it — the toast
  // should mean "done everywhere".
  await revalidatePublicCampaignSurfaces();
  // Best-effort founder notice (no-op until RESEND_* is configured); the
  // decision itself is already durable in the DB + in-app notification.
  void sendModerationDecisionEmail({
    campaignId,
    decision: newStatus,
    reason,
  });
  return Array.isArray(data) ? data[0] : data;
}

/**
 * Rotate or repair a campaign's Telegram invite link outside the approval
 * flow — also the way to attach one to a campaign that went live before the
 * channel requirement existed.
 */
export async function setCampaignTelegram(
  campaignId: string,
  inviteLink: string,
) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_set_campaign_telegram", {
    p_campaign_id: campaignId,
    p_invite_link: inviteLink,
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
  // Updates render on the cached public campaign page — purge it.
  await revalidatePublicCampaignSurfaces();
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
  // Published testimonials render on the cached landing page.
  await revalidatePublicCampaignSurfaces();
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
  await revalidatePublicCampaignSurfaces();
  return data;
}

export async function deleteTestimonial(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) throw error;
  await revalidatePublicCampaignSurfaces();
}
