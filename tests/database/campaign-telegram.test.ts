/**
 * Campaign Telegram channel boundary (migration 0037).
 *
 * The invite link is a private, admin-provisioned artefact: an administrator
 * creates the channel by hand and stores its link while approving the
 * campaign. These tests exercise the two things that make that safe —
 *   1. only an admin can write it, through the RPCs, never through PostgREST;
 *   2. only the owner, an admin, or a supporter with an ACTIVE reservation on
 *      a publicly visible campaign can read it
 * — under real authenticated identities rather than by reading policy text.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.SUPABASE_TEST_URL;
const anonKey = process.env.SUPABASE_TEST_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceRoleKey) {
  throw new Error("Missing local Supabase database-test environment");
}

const hostname = new URL(url).hostname;
if (!new Set(["127.0.0.1", "localhost", "[::1]"]).has(hostname)) {
  throw new Error(
    `Refusing database tests against non-loopback host: ${hostname}`,
  );
}

const PASSWORD = "CampaignTelegram123";
const LINK_A = "https://t.me/+AaBbCcDdEeFf01";
const LINK_B = "https://t.me/+ZzYyXxWwVvUu99";

type FixtureUser = { id: string; email: string; name: string };

const service = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const createdUserIds: string[] = [];
const createdCampaignIds: string[] = [];

let admin: FixtureUser;
let founder: FixtureUser;
let otherFounder: FixtureUser;
let supporter: FixtureUser;
let otherSupporter: FixtureUser;

let adminClient: SupabaseClient;
let founderClient: SupabaseClient;

/** Fresh submitted campaign per test, so approvals never collide. */
let submittedCampaignId = "";
/** Approved campaign with a channel, reused by the read-boundary tests. */
let liveCampaignId = "";

function userClient(): SupabaseClient {
  return createClient(url!, anonKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function createUser(
  label: string,
  metadataRole: string,
): Promise<FixtureUser> {
  const suffix = crypto.randomUUID();
  const name = `Campaign telegram ${label}`;
  const email = `campaign-telegram-${label}-${suffix}@example.test`;
  const { data, error } = await service.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { name, role: metadataRole },
  });
  if (error || !data.user)
    throw error ?? new Error(`Failed to create ${label}`);
  createdUserIds.push(data.user.id);
  return { id: data.user.id, email, name };
}

async function signIn(fixture: FixtureUser): Promise<SupabaseClient> {
  const client = userClient();
  const { error } = await client.auth.signInWithPassword({
    email: fixture.email,
    password: PASSWORD,
  });
  if (error) throw error;
  return client;
}

/** Canonical Asia/Tashkent end-of-day deadline (0036). */
function tashkentEndOfDayDeadline(daysFromNow: number): string {
  const dateStr = new Date(Date.now() + daysFromNow * 86_400_000)
    .toISOString()
    .slice(0, 10);
  return `${dateStr}T19:00:00.000Z`;
}

async function createCampaign(
  ownerId: string,
  label: string,
  status: "draft" | "submitted" | "active" = "submitted",
): Promise<string> {
  const marker = `${label}-${crypto.randomUUID()}`;
  const { data, error } = await service
    .from("campaigns")
    .insert({
      owner_id: ownerId,
      slug: `campaign-telegram-${marker}`,
      name: `Campaign telegram ${label}`,
      short_description: "Fixture description",
      category: "Tech",
      funding_type: "reward",
      funding_goal: 5_000_000,
      deadline: tashkentEndOfDayDeadline(30),
      status,
      image_urls: [],
      tags: [],
    })
    .select("id")
    .single();
  if (error) throw error;
  createdCampaignIds.push(data.id);
  return data.id;
}

async function reserve(
  client: SupabaseClient,
  campaignId: string,
): Promise<string> {
  const { data, error } = await client.rpc("create_reservation", {
    p_campaign_id: campaignId,
    p_intended_amount: 150_000,
    p_reward_tier_id: null,
    p_note: null,
  });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row.reservation_id;
}

/** What the caller can actually read back — null when RLS filters the row. */
async function readLink(
  client: SupabaseClient,
  campaignId: string,
): Promise<string | null> {
  const { data, error } = await client
    .from("campaign_telegram_channels")
    .select("invite_link")
    .eq("campaign_id", campaignId)
    .maybeSingle();
  if (error) throw error;
  return data?.invite_link ?? null;
}

describe.sequential("campaign telegram channel boundary", () => {
  beforeAll(async () => {
    admin = await createUser("admin", "supporter");
    founder = await createUser("founder", "founder");
    otherFounder = await createUser("other-founder", "founder");
    supporter = await createUser("supporter", "supporter");
    otherSupporter = await createUser("other-supporter", "supporter");

    // Promotion by service role is the only sanctioned admin path (0014).
    const { error: promoteError } = await service
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", admin.id);
    if (promoteError) throw promoteError;

    // Activation requires an identity-verified active founder owner (0031).
    const { error: verifyError } = await service
      .from("profiles")
      .update({ identity_verified: true })
      .eq("id", founder.id);
    if (verifyError) throw verifyError;

    adminClient = await signIn(admin);
    founderClient = await signIn(founder);

    submittedCampaignId = await createCampaign(founder.id, "submitted");

    liveCampaignId = await createCampaign(founder.id, "live");
    const approved = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: liveCampaignId,
      p_new_status: "active",
      p_reason: null,
      p_telegram_link: LINK_A,
    });
    if (approved.error) throw approved.error;
  });

  afterAll(async () => {
    if (createdCampaignIds.length > 0) {
      await service
        .from("campaign_reservations")
        .delete()
        .in("campaign_id", createdCampaignIds);
      await service
        .from("campaign_telegram_channels")
        .delete()
        .in("campaign_id", createdCampaignIds);
      await service
        .from("notifications")
        .delete()
        .in("project_id", createdCampaignIds);
      await service.from("campaigns").delete().in("id", createdCampaignIds);
    }
    if (admin?.id) {
      await service.from("admin_audit_log").delete().eq("admin_id", admin.id);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("refuses to activate a campaign without a Telegram invite link", async () => {
    const attempt = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: submittedCampaignId,
      p_new_status: "active",
      p_reason: null,
      p_telegram_link: null,
    });
    expect(attempt.error?.message).toContain(
      "Telegram invite link is required",
    );

    const still = await service
      .from("campaigns")
      .select("status")
      .eq("id", submittedCampaignId)
      .single();
    if (still.error) throw still.error;
    // The whole RPC is one transaction: a rejected link leaves the status alone.
    expect(still.data.status).toBe("submitted");
  });

  it("rejects a malformed or lookalike-host invite link", async () => {
    for (const bad of [
      "not-a-url",
      "http://t.me/+plainHttp",
      "https://t.me.evil.com/+lookalike",
      "https://evil.com/t.me/+path",
      "javascript:alert(1)",
    ]) {
      const attempt = await adminClient.rpc("admin_set_campaign_status", {
        p_campaign_id: submittedCampaignId,
        p_new_status: "active",
        p_reason: null,
        p_telegram_link: bad,
      });
      expect(attempt.error?.message, `expected rejection for ${bad}`).toContain(
        "valid",
      );
    }

    const still = await service
      .from("campaigns")
      .select("status")
      .eq("id", submittedCampaignId)
      .single();
    if (still.error) throw still.error;
    expect(still.data.status).toBe("submitted");
  });

  it("stores the link and activates in one call, and audits it", async () => {
    const approved = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: submittedCampaignId,
      p_new_status: "active",
      p_reason: null,
      p_telegram_link: LINK_A,
    });
    expect(approved.error).toBeNull();

    const stored = await service
      .from("campaigns")
      .select("status")
      .eq("id", submittedCampaignId)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.status).toBe("active");

    const channel = await service
      .from("campaign_telegram_channels")
      .select("invite_link, set_by")
      .eq("campaign_id", submittedCampaignId)
      .single();
    if (channel.error) throw channel.error;
    expect(channel.data.invite_link).toBe(LINK_A);
    expect(channel.data.set_by).toBe(admin.id);

    const audit = await service
      .from("admin_audit_log")
      .select("action, details")
      .eq("target_id", submittedCampaignId)
      .eq("action", "set_campaign_status")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
    if (audit.error) throw audit.error;
    expect((audit.data.details as Record<string, unknown>).telegram_link).toBe(
      LINK_A,
    );
  });

  it("still enforces 0031's owner checks alongside the new link requirement", async () => {
    // Regression guard: 0037 replaces admin_set_campaign_status, and 0031 —
    // not 0017 — is the definition it must extend. An implementation rebuilt
    // from 0017 would silently drop these two checks while every other test
    // still passed.
    const unverifiedFounder = await createUser("unverified", "founder");
    const unverifiedCampaign = await createCampaign(
      unverifiedFounder.id,
      "unverified-owner",
    );
    const unverified = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: unverifiedCampaign,
      p_new_status: "active",
      p_reason: null,
      p_telegram_link: LINK_A,
    });
    expect(unverified.error?.message).toContain("creator verification");

    const suspendedFounder = await createUser("suspended", "founder");
    const suspendedCampaign = await createCampaign(
      suspendedFounder.id,
      "suspended-owner",
    );
    const { error: setupError } = await service
      .from("profiles")
      .update({ identity_verified: true, status: "suspended" })
      .eq("id", suspendedFounder.id);
    if (setupError) throw setupError;

    const suspended = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: suspendedCampaign,
      p_new_status: "active",
      p_reason: null,
      p_telegram_link: LINK_A,
    });
    expect(suspended.error?.message).toContain("active founder");

    // Neither rejected campaign was left with a channel row.
    const orphans = await service
      .from("campaign_telegram_channels")
      .select("campaign_id")
      .in("campaign_id", [unverifiedCampaign, suspendedCampaign]);
    if (orphans.error) throw orphans.error;
    expect(orphans.data).toEqual([]);
  });

  it("rejects an invite link on a non-activating transition", async () => {
    const sendBack = await createCampaign(founder.id, "send-back");
    const attempt = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: sendBack,
      p_new_status: "draft",
      p_reason: "Needs a clearer budget",
      p_telegram_link: LINK_A,
    });
    expect(attempt.error?.message).toContain("only to activation");

    const still = await service
      .from("campaigns")
      .select("status")
      .eq("id", sendBack)
      .single();
    if (still.error) throw still.error;
    expect(still.data.status).toBe("submitted");
  });

  it("reuses the stored link when reinstating a cancelled campaign", async () => {
    const takenDown = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: liveCampaignId,
      p_new_status: "cancelled",
      p_reason: "Temporary takedown for this test",
      p_telegram_link: null,
    });
    expect(takenDown.error).toBeNull();

    // No link supplied — the stored one must satisfy the activation rule.
    const reinstated = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: liveCampaignId,
      p_new_status: "active",
      p_reason: null,
      p_telegram_link: null,
    });
    expect(reinstated.error).toBeNull();

    const channel = await service
      .from("campaign_telegram_channels")
      .select("invite_link")
      .eq("campaign_id", liveCampaignId)
      .single();
    if (channel.error) throw channel.error;
    expect(channel.data.invite_link).toBe(LINK_A);
  });

  it("blocks every non-admin from both write RPCs", async () => {
    const supporterClient = await signIn(supporter);
    const anon = userClient();

    for (const [label, client] of [
      ["founder", founderClient],
      ["supporter", supporterClient],
      ["anon", anon],
    ] as const) {
      const rotate = await client.rpc("admin_set_campaign_telegram", {
        p_campaign_id: liveCampaignId,
        p_invite_link: LINK_B,
      });
      expect(rotate.error, `${label} must not rotate the link`).not.toBeNull();

      const approve = await client.rpc("admin_set_campaign_status", {
        p_campaign_id: liveCampaignId,
        p_new_status: "cancelled",
        p_reason: "attempt",
        p_telegram_link: null,
      });
      expect(approve.error, `${label} must not moderate`).not.toBeNull();
    }

    // The link is unchanged after all of that.
    const channel = await service
      .from("campaign_telegram_channels")
      .select("invite_link")
      .eq("campaign_id", liveCampaignId)
      .single();
    if (channel.error) throw channel.error;
    expect(channel.data.invite_link).toBe(LINK_A);
  });

  it("blocks direct PostgREST writes to the channel table", async () => {
    const supporterClient = await signIn(supporter);
    const otherCampaign = await createCampaign(otherFounder.id, "no-write");

    for (const [label, client] of [
      ["founder", founderClient],
      ["supporter", supporterClient],
      ["admin", adminClient],
    ] as const) {
      const inserted = await client
        .from("campaign_telegram_channels")
        .insert({ campaign_id: otherCampaign, invite_link: LINK_B });
      expect(
        inserted.error,
        `${label} must not insert a channel directly`,
      ).not.toBeNull();

      const updated = await client
        .from("campaign_telegram_channels")
        .update({ invite_link: LINK_B })
        .eq("campaign_id", liveCampaignId)
        .select("campaign_id");
      // No update grant: either an explicit privilege error, or zero rows —
      // never a successful write.
      expect(updated.data ?? [], `${label} must not update a channel`).toEqual(
        [],
      );

      const deleted = await client
        .from("campaign_telegram_channels")
        .delete()
        .eq("campaign_id", liveCampaignId)
        .select("campaign_id");
      expect(deleted.data ?? [], `${label} must not delete a channel`).toEqual(
        [],
      );
    }

    const channel = await service
      .from("campaign_telegram_channels")
      .select("invite_link")
      .eq("campaign_id", liveCampaignId)
      .single();
    if (channel.error) throw channel.error;
    expect(channel.data.invite_link).toBe(LINK_A);
  });

  it("hides the invite from anonymous callers and unrelated users", async () => {
    const anon = userClient();
    // anon has no SELECT grant at all — a privilege error is the correct
    // outcome, and certainly not a row.
    const anonRead = await anon
      .from("campaign_telegram_channels")
      .select("invite_link")
      .eq("campaign_id", liveCampaignId);
    expect(anonRead.data ?? []).toEqual([]);

    const otherFounderClient = await signIn(otherFounder);
    expect(await readLink(otherFounderClient, liveCampaignId)).toBeNull();

    // An authenticated supporter who has NOT reserved sees nothing.
    const otherSupporterClient = await signIn(otherSupporter);
    expect(await readLink(otherSupporterClient, liveCampaignId)).toBeNull();
  });

  it("shows the invite to the owner and to an authorized admin", async () => {
    expect(await readLink(founderClient, liveCampaignId)).toBe(LINK_A);
    expect(await readLink(adminClient, liveCampaignId)).toBe(LINK_A);
  });

  it("grants the invite on reservation and withdraws it on cancellation", async () => {
    const supporterClient = await signIn(supporter);
    expect(await readLink(supporterClient, liveCampaignId)).toBeNull();

    const reservationId = await reserve(supporterClient, liveCampaignId);
    expect(await readLink(supporterClient, liveCampaignId)).toBe(LINK_A);

    const cancelled = await supporterClient.rpc("cancel_reservation", {
      p_reservation_id: reservationId,
    });
    expect(cancelled.error).toBeNull();
    expect(await readLink(supporterClient, liveCampaignId)).toBeNull();
  });

  it("withdraws the invite from a reserving supporter when the campaign is taken down", async () => {
    const supporterClient = await signIn(supporter);
    await reserve(supporterClient, liveCampaignId);
    expect(await readLink(supporterClient, liveCampaignId)).toBe(LINK_A);

    const takenDown = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: liveCampaignId,
      p_new_status: "cancelled",
      p_reason: "Takedown withdraws supporter access",
      p_telegram_link: null,
    });
    expect(takenDown.error).toBeNull();

    // Reservation still active, but the campaign is no longer public.
    expect(await readLink(supporterClient, liveCampaignId)).toBeNull();
    // The owner keeps access to their own campaign's channel.
    expect(await readLink(founderClient, liveCampaignId)).toBe(LINK_A);
  });

  it("lets an admin rotate the link out of band", async () => {
    const rotated = await adminClient.rpc("admin_set_campaign_telegram", {
      p_campaign_id: liveCampaignId,
      p_invite_link: LINK_B,
    });
    expect(rotated.error).toBeNull();
    expect(await readLink(founderClient, liveCampaignId)).toBe(LINK_B);

    const badRotate = await adminClient.rpc("admin_set_campaign_telegram", {
      p_campaign_id: liveCampaignId,
      p_invite_link: "https://t.me.evil.com/+lookalike",
    });
    expect(badRotate.error?.message).toContain("valid");
    expect(await readLink(founderClient, liveCampaignId)).toBe(LINK_B);

    const audit = await service
      .from("admin_audit_log")
      .select("action")
      .eq("target_id", liveCampaignId)
      .eq("action", "set_campaign_telegram")
      .limit(1)
      .single();
    if (audit.error) throw audit.error;
    expect(audit.data.action).toBe("set_campaign_telegram");
  });
});
