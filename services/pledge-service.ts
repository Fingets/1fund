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
 * The supporter detail page is still mock-backed, so we resolve the real
 * campaign by slug (slugify(name) matches the seeded slug) and then call the
 * create_pledge RPC. The RPC (SECURITY DEFINER) inserts the pledge for the
 * logged-in backer, auto-matches the highest affordable reward tier, and claims
 * a slot atomically — work a backer can't do directly under RLS. Returns the
 * server-generated txn_ref the confirmation page is routed to.
 */
export async function createPledge(
  project: Project,
  amount: number,
): Promise<{ txnRef: string }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id")
    .eq("slug", slugify(project.name))
    .maybeSingle();
  if (!campaign) throw new Error("Campaign not found");

  const { data, error } = await supabase.rpc("create_pledge", {
    p_campaign_id: campaign.id,
    p_amount: amount,
  });
  if (error) throw error;

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.txn_ref) throw new Error("Pledge failed");
  return { txnRef: row.txn_ref };
}
