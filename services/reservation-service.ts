import { createClient } from "@/utils/supabase/client";
import type { Project } from "@/app/supporter/projects/_types/project.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Reserve interest in a campaign without collecting money.
 *
 * This is the production-safe no-payment path. It writes only to
 * campaign_reservations through the create_reservation SECURITY DEFINER RPC;
 * it does not create pledges, transactions, refunds, payouts, or claim reward
 * slots. Returns the server-generated reservation_ref the confirmation page
 * is routed to.
 */
export async function createReservation(
  project: Project,
  intendedAmount: number,
  rewardTierId?: string,
): Promise<{ reservationRef: string }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  let campaignId = project.campaignId;
  if (!campaignId) {
    const { data: campaign } = await supabase
      .from("campaigns")
      .select("id")
      .eq("slug", slugify(project.name))
      .maybeSingle();
    if (!campaign) throw new Error("Campaign not found");
    campaignId = campaign.id;
  }

  const { data, error } = await supabase.rpc("create_reservation", {
    p_campaign_id: campaignId,
    p_intended_amount: intendedAmount,
    ...(rewardTierId ? { p_reward_tier_id: rewardTierId } : {}),
  });
  if (error) throw error;

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.reservation_ref) throw new Error("Reservation failed");
  return { reservationRef: row.reservation_ref };
}

/** Cancel one of the caller's own active reservations. */
export async function cancelReservation(reservationId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("cancel_reservation", {
    p_reservation_id: reservationId,
  });
  if (error) throw error;
}
