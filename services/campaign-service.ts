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
 * Thrown when `update_campaign_v1` rejects the save because
 * `expected_updated_at` no longer matches the stored row — the campaign was
 * edited elsewhere since this form was loaded. Callers should prompt a
 * reload rather than retry blindly (retrying would silently discard
 * whatever the other edit changed).
 */
export class CampaignConflictError extends Error {}

/**
 * Update a campaign's core details (the founder's edit, PR 2B — now atomic
 * and version-checked).
 *
 * Calls the `update_campaign_v1` SECURITY DEFINER RPC, which locks the
 * campaign row, checks `expectedUpdatedAt` against the row's actual
 * `updated_at` (optimistic concurrency — reuses the existing trigger-
 * maintained column rather than a new version number), validates the whole
 * payload, enforces the economic-term lock (funding goal / deadline are
 * immutable once the campaign leaves `draft`, per ADR-006), and then updates
 * the campaign plus replaces team members and milestones wholesale — all in
 * one transaction, so a mid-way failure can never leave the team wiped with
 * no milestones re-inserted. Reward tiers are intentionally NOT touched here
 * — they're edited separately on the Rewards tab.
 *
 * Returns the new `slug` (unchanged, but kept for API symmetry with create)
 * and the row's new `updatedAt`, which the caller should use as the next
 * `expectedUpdatedAt` if it saves again without reloading.
 */
export async function updateCampaign(
  campaignId: string,
  expectedUpdatedAt: string,
  formData: CreateProjectFormData,
  milestones: Milestone[],
): Promise<{ slug: string; updatedAt: string }> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const payload = {
    campaign_id: campaignId,
    expected_updated_at: expectedUpdatedAt,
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
    milestones: milestones.map((m) => ({
      title: m.title,
      description: m.description || null,
      deadline: m.deadline,
      completion: m.completion ?? 0,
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

  const { data, error } = await supabase.rpc("update_campaign_v1", {
    payload,
  });
  if (error) {
    if (error.message?.startsWith("validation:")) {
      throw new CampaignValidationError(error.message);
    }
    if (error.message?.startsWith("conflict:")) {
      throw new CampaignConflictError(error.message);
    }
    throw error;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.slug || !row?.updated_at) {
    throw new Error("Campaign update returned an unexpected result");
  }
  return { slug: row.slug, updatedAt: row.updated_at };
}
