/**
 * Campaign Telegram channel — read path.
 *
 * The invite link lives in `campaign_telegram_channels` (migration 0037),
 * written only by the admin RPCs. RLS decides who gets a row back: the
 * active campaign owner, an authorized admin, or an active supporter with a
 * confirmed paid Xazna invoice on a publicly visible campaign (0041).
 * Reservations alone do not grant access. A caller with no relationship
 * receives no row rather than an error, so the caller treats "no row" as "no
 * button" — never as a failure.
 */

import { createClient } from "@/utils/backend/client";

/**
 * The caller's authorized invite link for a campaign, or null when they hold
 * no relationship to it (or no channel has been provisioned yet).
 *
 * Throws only on an unexpected transport/database failure, so a real outage
 * stays distinguishable from an absent link (Phase 6 error-handling rule).
 */
export async function getCampaignTelegramLink(
  campaignId: string,
): Promise<string | null> {
  if (!campaignId) return null;
  const backend = createClient();
  const { data, error } = await backend
    .from("campaign_telegram_channels")
    .select("invite_link")
    .eq("campaign_id", campaignId)
    .maybeSingle();
  if (error) throw error;
  return data?.invite_link ?? null;
}
