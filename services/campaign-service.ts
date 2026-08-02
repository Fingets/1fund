import { createClient } from "@/utils/supabase/client";
import type {
  CreateProjectFormData,
  Milestone,
} from "@/app/founder/projects/_types/project.types";

/**
 * Thrown when `create_campaign_v1` rejects the payload itself (missing
 * field, non-positive amount, bad date, more than one "most popular" tier,
 * …) as opposed to an authorization or unexpected server failure. Callers
 * can catch this specifically to show a more targeted message.
 */
export class CampaignValidationError extends Error {}

/**
 * Create a campaign (E2.3 → PR 2A — the founder's first real write, now
 * atomic).
 *
 * Calls the `create_campaign_v1` SECURITY DEFINER RPC, which validates the
 * whole payload, resolves the review-gate status, generates a collision-safe
 * slug, and inserts the campaign plus its reward tiers, milestones, and team
 * members in one transaction. A PL/pgSQL function's writes are part of the
 * calling statement's transaction, so any rejection (validation or
 * otherwise) rolls back everything the function wrote — there is no partial
 * campaign to clean up, and no client-side best-effort rollback is needed.
 *
 * Returns the new campaign's slug + the status it was created with (the
 * success modal words the two outcomes differently).
 */
export async function createCampaign(
  formData: CreateProjectFormData,
  milestones: Milestone[],
): Promise<{ slug: string; status: "active" | "submitted" }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const payload = {
    name: formData.name,
    short_description: formData.shortDescription,
    full_description: formData.fullDescription || null,
    category: formData.category || null,
    funding_goal: Number(formData.fundingGoal),
    deadline: formData.campaignDeadline,
    video_url: formData.videoURL || null,
    image_urls: formData.images,
    tags: formData.tags,
    risks: formData.risks || null,
    reward_tiers: formData.rewardTiers.map((t) => ({
      name: t.name,
      amount_uzs: t.amountUZS,
      description: t.description,
      estimated_delivery: t.estimatedDelivery,
      quantity_limit: t.quantityLimit ?? null,
      is_popular: t.isPopular ?? false,
      telegram_link: t.telegramLink ?? null,
    })),
    milestones: milestones.map((m) => ({
      title: m.title,
      description: m.description || null,
      deadline: m.deadline,
    })),
    team_members: formData.team.map((tm) => ({
      name: tm.name,
      role: tm.role,
      description: tm.description || null,
      image_url: tm.image ?? null,
      twitter_url: tm.twitter ?? null,
      linkedin_url: tm.linkedin ?? null,
    })),
  };

  const { data, error } = await supabase.rpc("create_campaign_v1", {
    payload,
  });
  if (error) {
    if (error.message?.startsWith("validation:")) {
      throw new CampaignValidationError(error.message);
    }
    throw error;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.slug || (row.status !== "active" && row.status !== "submitted")) {
    // create_campaign_v1 only ever produces one of these two statuses; any
    // other value means the RPC contract changed underneath this client.
    throw new Error("Campaign creation returned an unexpected result");
  }
  return { slug: row.slug, status: row.status };
}

/**
 * Update a campaign's core details (the founder's edit).
 *
 * Resolves the campaign by slug scoped to the logged-in owner, updates the row
 * in place — the slug, status, and ownership never change — then replaces the
 * team + milestones wholesale. Both are display-only with no inbound foreign
 * keys, so a delete + re-insert is safe; milestone `completion` is carried
 * through so progress isn't reset. Reward tiers are intentionally NOT touched
 * here — they carry claimed-slot accounting and pledge references and are
 * edited on the Rewards tab. RLS (campaigns_write / team_write /
 * milestones_write) permits all of this because owner_id = auth.uid().
 */
export async function updateCampaign(
  slug: string,
  formData: CreateProjectFormData,
  milestones: Milestone[],
): Promise<{ slug: string }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id")
    .eq("slug", slug)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!campaign) throw new Error("Campaign not found");
  const campaignId = campaign.id;

  const { error: ue } = await supabase
    .from("campaigns")
    .update({
      name: formData.name,
      short_description: formData.shortDescription,
      full_description: formData.fullDescription || null,
      category: formData.category || null,
      funding_goal: Number(formData.fundingGoal),
      deadline: `${formData.campaignDeadline}T00:00:00Z`,
      video_url: formData.videoURL || null,
      image_urls: formData.images,
      tags: formData.tags,
      risks: formData.risks || null,
    })
    .eq("id", campaignId);
  if (ue) throw ue;

  // Team — replace wholesale (no inbound FKs, nothing to preserve).
  const { error: tde } = await supabase
    .from("team_members")
    .delete()
    .eq("campaign_id", campaignId);
  if (tde) throw tde;
  if (formData.team.length) {
    const { error: tie } = await supabase.from("team_members").insert(
      formData.team.map((tm, i) => ({
        campaign_id: campaignId,
        name: tm.name,
        role: tm.role,
        description: tm.description || null,
        image_url: tm.image ?? null,
        twitter_url: tm.twitter ?? null,
        linkedin_url: tm.linkedin ?? null,
        sort_order: i,
      })),
    );
    if (tie) throw tie;
  }

  // Milestones — replace wholesale, carrying completion so progress survives.
  const { error: mde } = await supabase
    .from("campaign_milestones")
    .delete()
    .eq("campaign_id", campaignId);
  if (mde) throw mde;
  if (milestones.length) {
    const { error: mie } = await supabase.from("campaign_milestones").insert(
      milestones.map((m, i) => ({
        campaign_id: campaignId,
        title: m.title,
        description: m.description || null,
        completion: m.completion ?? 0,
        deadline: m.deadline,
        sort_order: i,
      })),
    );
    if (mie) throw mie;
  }

  return { slug };
}
