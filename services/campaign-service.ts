import { createClient } from "@/utils/backend/client";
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

async function saveCampaign(payload: object, method: "POST" | "PATCH") {
  const response = await fetch("/api/campaigns", {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload }),
  });
  const result: {
    data?: { slug?: string; status?: string; updated_at?: string }[];
    error?: { message: string };
  } = await response.json();
  if (!response.ok && !result.error)
    throw new Error("Project could not be saved");
  return result;
}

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
      // No per-tier telegram_link: one admin-provisioned channel per campaign
      // replaced it (migration 0037). create_campaign_v1 defaults it to null.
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

  const { data, error } = await saveCampaign(payload, "POST");
  if (error) {
    if (error.message?.startsWith("validation:")) {
      throw new CampaignValidationError(error.message);
    }
    throw new Error(error.message);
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

  const { data, error } = await saveCampaign(payload, "PATCH");
  if (error) {
    if (error.message?.startsWith("validation:")) {
      throw new CampaignValidationError(error.message);
    }
    if (error.message?.startsWith("conflict:")) {
      throw new CampaignConflictError(error.message);
    }
    throw new Error(error.message);
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.slug || !row?.updated_at) {
    throw new Error("Campaign update returned an unexpected result");
  }
  return { slug: row.slug, updatedAt: row.updated_at };
}

/**
 * Resubmit a draft campaign (Phase 5 — closes the previously-open gap where a
 * founder sent back to draft had no in-app way forward).
 *
 * `draft→submitted` (review gate on) and `draft→active` (gate off) are
 * already legal direct-client transitions — `enforce_campaign_status_by_owner`
 * (migration 0017/0031) permits exactly these two, and no other status
 * change, for the owning founder. This reads the same `review_gate_enabled()`
 * RPC the create wizard already uses to resolve which of the two applies, then
 * performs the ordinary owner-scoped UPDATE; no new RPC or migration is
 * needed for a transition the database already allows.
 *
 * Takes the campaign's slug (the token the detail page already has) rather
 * than its internal id, and requires the update to actually return the
 * updated row: `campaigns_write` RLS scopes the UPDATE to the owner, so an
 * update whose WHERE clause doesn't match a row you own is a silent no-op —
 * not an error — under the ordinary Postgres/PostgREST contract. Selecting
 * the row back and checking it exists turns that silent-no-op case into an
 * explicit thrown error instead of a false "success" toast.
 */
export async function resubmitCampaign(
  slug: string,
): Promise<{ status: "submitted" | "active" }> {
  const backend = createClient();

  const { data: gateOn, error: gateError } = await backend.rpc(
    "review_gate_enabled",
  );
  if (gateError) throw gateError;

  const status: "submitted" | "active" = gateOn ? "submitted" : "active";
  const { data, error } = await backend
    .from("campaigns")
    .update({ status })
    .eq("slug", slug)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Campaign not found or not owned by you");

  return { status };
}
