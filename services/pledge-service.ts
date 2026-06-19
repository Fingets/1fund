import { createClient } from "@/utils/supabase/client";
import type { Project } from "@/app/supporter/projects/_types/project.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Back a campaign (E2.4 — the supporter's real write).
 *
 * Calls the create_pledge RPC (SECURITY DEFINER) which inserts the pledge for the
 * logged-in backer and claims a reward slot atomically — work a backer can't do
 * directly under RLS. When `rewardTierId` is given (the «Выбрать» flow), the RPC
 * claims THAT specific tier or fails; otherwise it auto-matches the highest
 * affordable tier. The campaign id comes straight off the resolved project
 * (`campaignId`); we fall back to a slug lookup only if it's missing. Returns the
 * server-generated txn_ref the confirmation page is routed to.
 */
export async function createPledge(
  project: Project,
  amount: number,
  rewardTierId?: string,
): Promise<{ txnRef: string }> {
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

  const { data, error } = await supabase.rpc("create_pledge", {
    p_campaign_id: campaignId,
    p_amount: amount,
    ...(rewardTierId ? { p_reward_tier_id: rewardTierId } : {}),
  });
  if (error) throw error;

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.txn_ref) throw new Error("Pledge failed");
  return { txnRef: row.txn_ref };
}
