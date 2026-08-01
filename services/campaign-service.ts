import { createClient } from "@/utils/supabase/client";
import type {
  CreateProjectFormData,
  Milestone,
} from "@/app/founder/projects/_types/project.types";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Create a campaign (E2.3 — the founder's first real write).
 *
 * Inserts the campaign owned by the logged-in founder plus its reward tiers,
 * milestones, and team members. RLS (campaigns_write / tiers_write / …)
 * permits these inserts because owner_id = auth.uid().
 *
 * Review gate (A3): when platform_settings.review_gate_enabled is on, the
 * campaign is created as 'submitted' and only goes live after an admin
 * approves it from the moderation queue; when off, it publishes immediately
 * as 'active' (the original MVP behavior). A DB trigger enforces the same
 * rule server-side, so this read is UX, not security.
 *
 * Returns the new campaign's slug + the status it was created with (the
 * success modal words the two outcomes differently). On a child-row failure
 * the just-created campaign is best-effort deleted so we don't leave a
 * campaign with no reward tiers behind (there is no transaction across the
 * supabase-js calls).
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

  const { data: gateRow } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "review_gate_enabled")
    .maybeSingle();
  const status: "active" | "submitted" =
    gateRow?.value === true ? "submitted" : "active";

  // Unique slug: fall back to a short suffix if the base is already taken.
  const base = slugify(formData.name) || "campaign";
  const { data: clash } = await supabase
    .from("campaigns")
    .select("id")
    .eq("slug", base)
    .maybeSingle();
  let slug = clash ? `${base}-${Date.now().toString(36).slice(-4)}` : base;
  const campaignFields = {
    owner_id: user.id,
    name: formData.name,
    short_description: formData.shortDescription,
    full_description: formData.fullDescription || null,
    category: formData.category || null,
    funding_type: "reward" as const,
    funding_goal: Number(formData.fundingGoal),
    deadline: `${formData.campaignDeadline}T00:00:00Z`,
    status,
    video_url: formData.videoURL || null,
    image_urls: formData.images,
    tags: formData.tags,
    risks: formData.risks || null,
  };

  const insertCampaign = (candidateSlug: string) =>
    supabase
      .from("campaigns")
      .insert({ ...campaignFields, slug: candidateSlug })
      .select("id, slug")
      .single();

  let insertResult = await insertCampaign(slug);
  // RLS intentionally hides another owner's private slug, so the optimistic
  // preflight above cannot prove global uniqueness. Retry a hidden/concurrent
  // collision with a high-entropy suffix instead of surfacing a broken create.
  if (insertResult.error?.code === "23505") {
    slug = `${base}-${crypto.randomUUID().slice(0, 8)}`;
    insertResult = await insertCampaign(slug);
  }
  if (insertResult.error) throw insertResult.error;
  const campaign = insertResult.data;
  const campaignId = campaign.id;

  try {
    if (formData.rewardTiers.length) {
      const { error: te } = await supabase.from("reward_tiers").insert(
        formData.rewardTiers.map((t, i) => ({
          campaign_id: campaignId,
          name: t.name,
          amount_uzs: t.amountUZS,
          description: t.description,
          estimated_delivery: t.estimatedDelivery,
          quantity_limit: t.quantityLimit ?? null,
          is_popular: t.isPopular ?? false,
          telegram_link: t.telegramLink ?? null,
          slots_taken: 0,
          sort_order: i,
        })),
      );
      if (te) throw te;
    }

    if (milestones.length) {
      const { error: me } = await supabase.from("campaign_milestones").insert(
        milestones.map((m, i) => ({
          campaign_id: campaignId,
          title: m.title,
          description: m.description || null,
          completion: 0,
          deadline: m.deadline,
          sort_order: i,
        })),
      );
      if (me) throw me;
    }

    if (formData.team.length) {
      const { error: tme } = await supabase.from("team_members").insert(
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
      if (tme) throw tme;
    }
  } catch (childError) {
    // Roll back the orphaned campaign (best effort) before surfacing the error.
    await supabase.from("campaigns").delete().eq("id", campaignId);
    throw childError;
  }

  return { slug: campaign.slug, status };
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
