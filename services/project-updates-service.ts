import { createClient } from "@/utils/supabase/client";
import type { CampaignUpdate } from "@/app/founder/projects/_types/project.types";

type Row = { id: string; title: string; body: string; created_at: string };

const toUpdate = (r: Row): CampaignUpdate => ({
  id: r.id,
  title: r.title,
  body: r.body,
  createdAt: r.created_at,
});

/** Campaign updates, newest first (public read — updates_read is open). */
export async function listCampaignUpdates(
  campaignId: string,
): Promise<CampaignUpdate[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("campaign_updates")
    .select("id, title, body, created_at")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => toUpdate(r as Row));
}

/**
 * Post a new update. RLS (updates_write) only lets the campaign owner insert,
 * so this succeeds for the founder and is rejected for anyone else. Returns the
 * refreshed list so the timeline reflects the new post immediately — and since
 * the supporter feed + public page read the same table, it surfaces there too.
 */
export async function postCampaignUpdate(
  campaignId: string,
  update: { title: string; body: string },
): Promise<CampaignUpdate[]> {
  const supabase = createClient();
  const { error } = await supabase.from("campaign_updates").insert({
    campaign_id: campaignId,
    title: update.title,
    body: update.body,
  });
  if (error) throw error;
  return listCampaignUpdates(campaignId);
}
