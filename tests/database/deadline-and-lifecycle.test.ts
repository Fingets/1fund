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

const PASSWORD = "DeadlineLifecycle123";

type FixtureUser = {
  id: string;
  email: string;
  name: string;
};

const service = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const createdUserIds: string[] = [];
const createdCampaignIds: string[] = [];

let founder: FixtureUser;
let supporter: FixtureUser;
let admin: FixtureUser;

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
  const name = `Deadline lifecycle ${label}`;
  const email = `deadline-lifecycle-${label}-${suffix}@example.test`;
  const { data, error } = await service.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { name, role: metadataRole },
  });
  if (error || !data.user) {
    throw error ?? new Error(`Failed to create ${label}`);
  }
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

async function createCampaignFixture(
  ownerId: string,
  status: "draft" | "submitted" | "active",
  deadline: string,
  overrides: Record<string, unknown> = {},
) {
  const marker = crypto.randomUUID();
  const { data, error } = await service
    .from("campaigns")
    .insert({
      owner_id: ownerId,
      slug: `deadline-lifecycle-${marker}`,
      name: `Deadline lifecycle fixture ${marker}`,
      short_description: "Fixture description",
      category: "Tech",
      funding_type: "reward",
      funding_goal: 1_000_000,
      deadline,
      status,
      image_urls: [],
      tags: [],
      ...overrides,
    })
    .select("id, slug, updated_at, deadline")
    .single();
  if (error) throw error;
  createdCampaignIds.push(data.id);
  return data;
}

describe.sequential("deadline normalization and lifecycle enforcement", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    supporter = await createUser("supporter", "supporter");
    admin = await createUser("admin", "supporter");

    const { error: adminSetupError } = await service
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", admin.id);
    if (adminSetupError) throw adminSetupError;
    const { error: verifyError } = await service
      .from("profiles")
      .update({ identity_verified: true })
      .eq("id", founder.id);
    if (verifyError) throw verifyError;
  });

  afterAll(async () => {
    if (createdCampaignIds.length > 0) {
      await service.from("campaigns").delete().in("id", createdCampaignIds);
    }
    if (admin?.id) {
      await service.from("admin_audit_log").delete().eq("admin_id", admin.id);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("maps a selected date to the exact Asia/Tashkent closing instant", async () => {
    const client = await signIn(founder);
    // A date comfortably in the future so it's always valid regardless of
    // when this suite runs.
    const future = new Date(Date.now() + 60 * 86_400_000);
    const dateStr = future.toISOString().slice(0, 10);

    const payload = {
      name: `Deadline mapping ${crypto.randomUUID()}`,
      short_description: "desc",
      category: "Tech",
      funding_goal: 1_000_000,
      deadline: dateStr,
      image_urls: [],
      tags: [],
      reward_tiers: [
        {
          name: "Tier",
          amount_uzs: 10_000,
          description: "desc",
          estimated_delivery: dateStr,
          is_popular: false,
        },
      ],
      milestones: [],
      team_members: [],
    };
    const result = await client.rpc("create_campaign_v1", { payload });
    expect(result.error).toBeNull();
    const row = Array.isArray(result.data) ? result.data[0] : result.data;
    createdCampaignIds.push(row.campaign_id);

    const stored = await service
      .from("campaigns")
      .select("deadline")
      .eq("id", row.campaign_id)
      .single();
    if (stored.error) throw stored.error;

    // Expected: midnight of (dateStr + 1 day) in Asia/Tashkent (UTC+5) ==
    // that same next day at 19:00:00 UTC.
    const [y, m, d] = dateStr.split("-").map(Number);
    const nextDayUtcMidnight = Date.UTC(y, m - 1, d + 1, 0, 0, 0);
    const expectedUtcMs = nextDayUtcMidnight - 5 * 60 * 60 * 1000;
    expect(new Date(stored.data.deadline).getTime()).toBe(expectedUtcMs);
  });

  it("keeps a campaign open one second before its deadline and closed one second after", async () => {
    const stillOpen = await createCampaignFixture(
      founder.id,
      "active",
      new Date(Date.now() + 1_000).toISOString(),
    );
    const justClosed = await createCampaignFixture(
      founder.id,
      "active",
      new Date(Date.now() - 1_000).toISOString(),
    );

    // is_campaign_open is granted to `authenticated` only (its intended
    // caller); the service-role client has no execute grant on it, matching
    // the same pattern already used for every other ordinary-client RPC.
    const client = await signIn(founder);
    const openCheck = await client.rpc("is_campaign_open", {
      p_campaign_id: stillOpen.id,
    });
    const closedCheck = await client.rpc("is_campaign_open", {
      p_campaign_id: justClosed.id,
    });
    expect(openCheck.error).toBeNull();
    expect(openCheck.data).toBe(true);
    expect(closedCheck.error).toBeNull();
    expect(closedCheck.data).toBe(false);
  });

  it("rejects a reservation on an expired (but still active) campaign", async () => {
    const expired = await createCampaignFixture(
      founder.id,
      "active",
      new Date(Date.now() - 60_000).toISOString(),
    );
    const client = await signIn(supporter);

    const result = await client.rpc("create_reservation", {
      p_campaign_id: expired.id,
      p_intended_amount: 100_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(result.error).not.toBeNull();
    expect(result.error?.message).toContain("not open");

    const stored = await service
      .from("campaign_reservations")
      .select("id")
      .eq("campaign_id", expired.id);
    if (stored.error) throw stored.error;
    expect(stored.data).toEqual([]);
  });

  it("still accepts a reservation on a campaign open until tomorrow", async () => {
    const open = await createCampaignFixture(
      founder.id,
      "active",
      new Date(Date.now() + 86_400_000).toISOString(),
    );
    const client = await signIn(supporter);

    const result = await client.rpc("create_reservation", {
      p_campaign_id: open.id,
      p_intended_amount: 100_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(result.error).toBeNull();
  });

  it("rejects an illegal admin transition and a founder's self-approval attempt", async () => {
    const draft = await createCampaignFixture(
      founder.id,
      "draft",
      new Date(Date.now() + 86_400_000).toISOString(),
    );
    const adminClient = await signIn(admin);

    // draft -> active is not a legal admin_set_campaign_status transition
    // (only submitted -> active is).
    const illegalAdminTransition = await adminClient.rpc(
      "admin_set_campaign_status",
      { p_campaign_id: draft.id, p_new_status: "active", p_reason: null },
    );
    expect(illegalAdminTransition.error?.message).toContain(
      "illegal transition",
    );

    const submitted = await createCampaignFixture(
      founder.id,
      "submitted",
      new Date(Date.now() + 86_400_000).toISOString(),
    );
    const founderClient = await signIn(founder);
    // A founder cannot self-approve their own submitted campaign by writing
    // the status column directly — only draft->submitted/draft->active are
    // legal direct-client transitions (enforce_campaign_status_by_owner).
    const selfApproval = await founderClient
      .from("campaigns")
      .update({ status: "active" })
      .eq("id", submitted.id)
      .select("id");
    expect(selfApproval.error).not.toBeNull();

    const stored = await service
      .from("campaigns")
      .select("status")
      .eq("id", submitted.id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.status).toBe("submitted");
  });

  it("lets an admin approve a submission and writes an audit event", async () => {
    const submitted = await createCampaignFixture(
      founder.id,
      "submitted",
      new Date(Date.now() + 86_400_000).toISOString(),
    );
    const adminClient = await signIn(admin);

    const approval = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: submitted.id,
      p_new_status: "active",
      p_reason: null,
      // 0037: activation requires the campaign's Telegram invite link.
      p_telegram_link: "https://t.me/+DeadlineLifecycle1",
    });
    expect(approval.error).toBeNull();

    const stored = await service
      .from("campaigns")
      .select("status")
      .eq("id", submitted.id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.status).toBe("active");

    const audit = await service
      .from("admin_audit_log")
      .select("action, target_id")
      .eq("admin_id", admin.id)
      .eq("action", "set_campaign_status")
      .eq("target_id", submitted.id);
    if (audit.error) throw audit.error;
    expect(audit.data.length).toBeGreaterThan(0);
  });

  it("keeps the economic-term lock in force under the new deadline conversion", async () => {
    const submitted = await createCampaignFixture(
      founder.id,
      "submitted",
      new Date(Date.now() + 86_400_000).toISOString(),
    );
    const client = await signIn(founder);
    const stored = await service
      .from("campaigns")
      .select("updated_at, funding_goal")
      .eq("id", submitted.id)
      .single();
    if (stored.error) throw stored.error;

    const attempt = await client.rpc("update_campaign_v1", {
      payload: {
        campaign_id: submitted.id,
        expected_updated_at: stored.data.updated_at,
        name: "Attempted economic change",
        short_description: "desc",
        category: "Tech",
        funding_goal: Number(stored.data.funding_goal) + 500_000,
        deadline: new Date(Date.now() + 200 * 86_400_000)
          .toISOString()
          .slice(0, 10),
        image_urls: [],
        tags: [],
        risks: null,
        milestones: [],
        team_members: [],
      },
    });
    expect(attempt.error?.message).toContain("validation:");
  });

  it("supports the full return-to-draft, resubmit, and re-approve cycle", async () => {
    const submitted = await createCampaignFixture(
      founder.id,
      "submitted",
      new Date(Date.now() + 86_400_000).toISOString(),
    );
    const adminClient = await signIn(admin);
    const founderClient = await signIn(founder);

    const sendBack = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: submitted.id,
      p_new_status: "draft",
      p_reason: "Please clarify the funding goal",
    });
    expect(sendBack.error).toBeNull();

    const afterSendBack = await service
      .from("campaigns")
      .select("status, updated_at, funding_goal")
      .eq("id", submitted.id)
      .single();
    if (afterSendBack.error) throw afterSendBack.error;
    expect(afterSendBack.data.status).toBe("draft");

    // Now that it's back in draft, the founder can change economic terms.
    const newDeadline = new Date(Date.now() + 120 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    const edit = await founderClient.rpc("update_campaign_v1", {
      payload: {
        campaign_id: submitted.id,
        expected_updated_at: afterSendBack.data.updated_at,
        name: "Revised after feedback",
        short_description: "desc",
        category: "Tech",
        funding_goal: Number(afterSendBack.data.funding_goal) + 500_000,
        deadline: newDeadline,
        image_urls: [],
        tags: [],
        risks: null,
        milestones: [],
        team_members: [],
      },
    });
    expect(edit.error).toBeNull();

    // Founder resubmits — a direct status write is the existing, RLS/trigger
    // -sanctioned path (no dedicated RPC exists for this; see DECISIONS.md
    // ADR-015 for why one wasn't added in this PR).
    const resubmit = await founderClient
      .from("campaigns")
      .update({ status: "submitted" })
      .eq("id", submitted.id)
      .select("id, status");
    expect(resubmit.error).toBeNull();
    expect(resubmit.data?.[0]?.status).toBe("submitted");

    const approve = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: submitted.id,
      p_new_status: "active",
      p_reason: null,
      // 0037: activation requires the campaign's Telegram invite link.
      p_telegram_link: "https://t.me/+DeadlineLifecycle2",
    });
    expect(approve.error).toBeNull();

    const final = await service
      .from("campaigns")
      .select("status, name, funding_goal")
      .eq("id", submitted.id)
      .single();
    if (final.error) throw final.error;
    expect(final.data.status).toBe("active");
    expect(final.data.name).toBe("Revised after feedback");
  });
});
