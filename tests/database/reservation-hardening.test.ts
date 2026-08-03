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

const PASSWORD = "ReservationHardening123";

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
let otherFounder: FixtureUser;
let supporter: FixtureUser;
let otherSupporter: FixtureUser;
let suspendedSupporter: FixtureUser;
let suspendedSupporterClient: SupabaseClient;

let campaignId = "";
let tierLowId = "";
let tierHighId = "";
let foreignTierId = "";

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
  const name = `Reservation hardening ${label}`;
  const email = `reservation-hardening-${label}-${suffix}@example.test`;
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

// Matches the app's canonical conversion (0036, campaign_deadline_from_date:
// midnight of date+1 in Asia/Tashkent, i.e. 19:00 UTC on the selected date)
// so a fixture campaign's stored deadline already round-trips through
// update_campaign_v1 unchanged — a non-canonical fixture deadline would trip
// the economic-term lock on any edit test, same lesson as Step 8.
function tashkentEndOfDayDeadline(daysFromNow: number): string {
  const dateStr = new Date(Date.now() + daysFromNow * 86_400_000)
    .toISOString()
    .slice(0, 10);
  return `${dateStr}T19:00:00.000Z`;
}

async function createCampaign(
  ownerId: string,
  label: string,
  status: "draft" | "active" = "active",
  deadline = tashkentEndOfDayDeadline(30),
): Promise<string> {
  const marker = `${label}-${crypto.randomUUID()}`;
  const { data, error } = await service
    .from("campaigns")
    .insert({
      owner_id: ownerId,
      slug: `reservation-hardening-${marker}`,
      name: `Reservation hardening ${label}`,
      short_description: "Fixture description",
      category: "Tech",
      funding_type: "reward",
      funding_goal: 5_000_000,
      deadline,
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

async function createTier(
  campaignId: string,
  amountUzs: number,
): Promise<string> {
  const { data, error } = await service
    .from("reward_tiers")
    .insert({
      campaign_id: campaignId,
      name: `Tier ${amountUzs}`,
      amount_uzs: amountUzs,
      description: "Fixture tier",
      estimated_delivery: new Date(Date.now() + 60 * 86_400_000)
        .toISOString()
        .slice(0, 10),
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

describe.sequential("reservation lifecycle hardening", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    otherFounder = await createUser("other-founder", "founder");
    supporter = await createUser("supporter", "supporter");
    otherSupporter = await createUser("other-supporter", "supporter");
    suspendedSupporter = await createUser("suspended-supporter", "supporter");

    campaignId = await createCampaign(founder.id, "primary");
    tierLowId = await createTier(campaignId, 100_000);
    tierHighId = await createTier(campaignId, 200_000);

    const foreignCampaignId = await createCampaign(otherFounder.id, "other");
    foreignTierId = await createTier(foreignCampaignId, 150_000);

    suspendedSupporterClient = await signIn(suspendedSupporter);
    const { error: suspendError } = await service
      .from("profiles")
      .update({ status: "suspended" })
      .eq("id", suspendedSupporter.id);
    if (suspendError) throw suspendError;
  });

  afterAll(async () => {
    if (createdCampaignIds.length > 0) {
      await service
        .from("campaign_reservations")
        .delete()
        .in("campaign_id", createdCampaignIds);
      await service.from("campaigns").delete().in("id", createdCampaignIds);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("lets an active supporter reserve, snapshots campaign terms, and preserves history on cancel", async () => {
    const client = await signIn(supporter);
    const created = await client.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 150_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(created.error).toBeNull();
    const row = Array.isArray(created.data) ? created.data[0] : created.data;
    expect(row.reservation_ref).toMatch(/^RSV-/);

    const stored = await service
      .from("campaign_reservations")
      .select(
        "status, campaign_name_snapshot, campaign_category_snapshot, campaign_funding_goal_snapshot",
      )
      .eq("id", row.reservation_id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.status).toBe("active");
    expect(stored.data.campaign_name_snapshot).toBe(
      "Reservation hardening primary",
    );
    expect(Number(stored.data.campaign_funding_goal_snapshot)).toBe(5_000_000);

    const cancelled = await client.rpc("cancel_reservation", {
      p_reservation_id: row.reservation_id,
    });
    expect(cancelled.error).toBeNull();

    const afterCancel = await service
      .from("campaign_reservations")
      .select("status, cancelled_at")
      .eq("id", row.reservation_id)
      .single();
    if (afterCancel.error) throw afterCancel.error;
    expect(afterCancel.data.status).toBe("cancelled");
    expect(afterCancel.data.cancelled_at).toBeTruthy();
  });

  it("blocks a founder and a suspended supporter from reserving", async () => {
    const founderClient = await signIn(founder);
    const founderAttempt = await founderClient.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 150_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(founderAttempt.error?.message).toContain("supporter role");

    const suspendedAttempt = await suspendedSupporterClient.rpc(
      "create_reservation",
      {
        p_campaign_id: campaignId,
        p_intended_amount: 150_000,
        p_reward_tier_id: null,
        p_note: null,
      },
    );
    expect(suspendedAttempt.error?.message).toContain("suspended");
  });

  it("blocks a campaign owner from reserving their own campaign", async () => {
    // A founder can never pass is_supporter(), so that role check alone
    // already makes ordinary self-reservation unreachable — but it doesn't
    // exercise the dedicated owner guard. Roles are immutable via
    // column-level grants (0014), so the only way a supporter-role account
    // ends up owning a campaign is a data anomaly; construct exactly that
    // (a service-role insert bypassing create_campaign_v1's is_founder()
    // check) to isolate the owner check itself, the same category of
    // anomaly 0031's rollout preflight already treats as a real concern.
    const anomalousCampaign = await service
      .from("campaigns")
      .insert({
        owner_id: supporter.id,
        slug: `reservation-hardening-owner-anomaly-${crypto.randomUUID()}`,
        name: "Owner anomaly fixture",
        short_description: "desc",
        category: "Tech",
        funding_type: "reward",
        funding_goal: 1_000_000,
        deadline: new Date(Date.now() + 30 * 86_400_000).toISOString(),
        status: "active",
        image_urls: [],
        tags: [],
      })
      .select("id")
      .single();
    if (anomalousCampaign.error) throw anomalousCampaign.error;
    createdCampaignIds.push(anomalousCampaign.data.id);

    const client = await signIn(supporter);
    const attempt = await client.rpc("create_reservation", {
      p_campaign_id: anomalousCampaign.data.id,
      p_intended_amount: 150_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(attempt.error?.message).toContain("owners cannot reserve interest");

    const stored = await service
      .from("campaign_reservations")
      .select("id")
      .eq("campaign_id", anomalousCampaign.data.id);
    if (stored.error) throw stored.error;
    expect(stored.data).toEqual([]);
  });

  it("blocks a reservation on a draft (inactive) campaign and on an expired one", async () => {
    const draftCampaignId = await createCampaign(founder.id, "draft", "draft");
    const expiredCampaignId = await createCampaign(
      founder.id,
      "expired",
      "active",
      new Date(Date.now() - 60_000).toISOString(),
    );
    const client = await signIn(supporter);

    const draftAttempt = await client.rpc("create_reservation", {
      p_campaign_id: draftCampaignId,
      p_intended_amount: 150_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(draftAttempt.error?.message).toContain("not open");

    const expiredAttempt = await client.rpc("create_reservation", {
      p_campaign_id: expiredCampaignId,
      p_intended_amount: 150_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(expiredAttempt.error?.message).toContain("not open");
  });

  it("rejects a reward tier that belongs to a different campaign", async () => {
    const client = await signIn(supporter);
    const attempt = await client.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 150_000,
      p_reward_tier_id: foreignTierId,
      p_note: null,
    });
    expect(attempt.error?.message).toContain("reward tier not found");
  });

  it("rejects an amount below the selected reward tier's minimum", async () => {
    const client = await signIn(supporter);
    const attempt = await client.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 100_000, // below tierHigh's 200_000
      p_reward_tier_id: tierHighId,
      p_note: null,
    });
    expect(attempt.error?.message).toContain("below the selected reward tier");

    const stored = await service
      .from("campaign_reservations")
      .select("id")
      .eq("campaign_id", campaignId)
      .eq("supporter_id", supporter.id)
      .eq("status", "active");
    if (stored.error) throw stored.error;
    expect(stored.data).toEqual([]);
  });

  it("enforces one active reservation per supporter per campaign, refreshing in place", async () => {
    const client = await signIn(otherSupporter);
    const first = await client.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 100_000,
      p_reward_tier_id: tierLowId,
      p_note: null,
    });
    expect(first.error).toBeNull();
    const firstRow = Array.isArray(first.data) ? first.data[0] : first.data;

    const second = await client.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 200_000,
      p_reward_tier_id: tierHighId,
      p_note: null,
    });
    expect(second.error).toBeNull();
    const secondRow = Array.isArray(second.data) ? second.data[0] : second.data;
    expect(secondRow.reservation_id).toBe(firstRow.reservation_id);
    expect(secondRow.reservation_ref).toBe(firstRow.reservation_ref);

    const rows = await service
      .from("campaign_reservations")
      .select("id, intended_amount, reward_tier_id")
      .eq("campaign_id", campaignId)
      .eq("supporter_id", otherSupporter.id);
    if (rows.error) throw rows.error;
    expect(rows.data).toHaveLength(1);
    expect(Number(rows.data[0].intended_amount)).toBe(200_000);
    expect(rows.data[0].reward_tier_id).toBe(tierHighId);

    // Clean up so this fixture doesn't interfere with later aggregate math.
    await client.rpc("cancel_reservation", {
      p_reservation_id: firstRow.reservation_id,
    });
  });

  it("only lets the reservation's own supporter cancel it", async () => {
    const client = await signIn(supporter);
    const created = await client.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 100_000,
      p_reward_tier_id: tierLowId,
      p_note: null,
    });
    expect(created.error).toBeNull();
    const row = Array.isArray(created.data) ? created.data[0] : created.data;

    const otherClient = await signIn(otherSupporter);
    const wrongCancel = await otherClient.rpc("cancel_reservation", {
      p_reservation_id: row.reservation_id,
    });
    expect(wrongCancel.error).not.toBeNull();

    const stored = await service
      .from("campaign_reservations")
      .select("status")
      .eq("id", row.reservation_id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.status).toBe("active");

    // Clean up.
    await client.rpc("cancel_reservation", {
      p_reservation_id: row.reservation_id,
    });
  });

  it("keeps the reservation snapshot unchanged after the founder edits the campaign", async () => {
    const editableCampaignId = await createCampaign(founder.id, "editable");
    const client = await signIn(supporter);
    const created = await client.rpc("create_reservation", {
      p_campaign_id: editableCampaignId,
      p_intended_amount: 150_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(created.error).toBeNull();
    const row = Array.isArray(created.data) ? created.data[0] : created.data;

    const before = await service
      .from("campaigns")
      .select("updated_at, funding_goal, deadline")
      .eq("id", editableCampaignId)
      .single();
    if (before.error) throw before.error;

    const founderClient = await signIn(founder);
    // This campaign is active, so update_campaign_v1's economic-term lock
    // (Step 7/8) requires funding_goal/deadline to round-trip unchanged —
    // echo back the row's actual stored values rather than reconstructing
    // them, exactly as a real edit form (seeded from a read) would.
    const edit = await founderClient.rpc("update_campaign_v1", {
      payload: {
        campaign_id: editableCampaignId,
        expected_updated_at: before.data.updated_at,
        name: "Renamed after reservation",
        short_description: "Updated description",
        category: "Creative",
        funding_goal: Number(before.data.funding_goal),
        deadline: (before.data.deadline as string).slice(0, 10),
        image_urls: [],
        tags: [],
        risks: null,
        milestones: [],
        team_members: [],
      },
    });
    expect(edit.error).toBeNull();

    const snapshot = await service
      .from("campaign_reservations")
      .select("campaign_name_snapshot, campaign_category_snapshot")
      .eq("id", row.reservation_id)
      .single();
    if (snapshot.error) throw snapshot.error;
    expect(snapshot.data.campaign_name_snapshot).toBe(
      "Reservation hardening editable",
    );
    expect(snapshot.data.campaign_category_snapshot).toBe("Tech");

    await client.rpc("cancel_reservation", {
      p_reservation_id: row.reservation_id,
    });
  });

  it("excludes a cancelled reservation from the founder-facing aggregate", async () => {
    const aggregateCampaignId = await createCampaign(founder.id, "aggregate");
    const first = await signIn(supporter);
    const second = await signIn(otherSupporter);

    const firstReservation = await first.rpc("create_reservation", {
      p_campaign_id: aggregateCampaignId,
      p_intended_amount: 300_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(firstReservation.error).toBeNull();
    const secondReservation = await second.rpc("create_reservation", {
      p_campaign_id: aggregateCampaignId,
      p_intended_amount: 400_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(secondReservation.error).toBeNull();

    const beforeCancel = await service
      .from("campaign_interest_stats")
      .select("reserved_interest_amount, reservers_count")
      .eq("campaign_id", aggregateCampaignId)
      .single();
    if (beforeCancel.error) throw beforeCancel.error;
    expect(Number(beforeCancel.data.reserved_interest_amount)).toBe(700_000);
    expect(beforeCancel.data.reservers_count).toBe(2);

    const secondRow = Array.isArray(secondReservation.data)
      ? secondReservation.data[0]
      : secondReservation.data;
    const cancel = await second.rpc("cancel_reservation", {
      p_reservation_id: secondRow.reservation_id,
    });
    expect(cancel.error).toBeNull();

    const afterCancel = await service
      .from("campaign_interest_stats")
      .select("reserved_interest_amount, reservers_count")
      .eq("campaign_id", aggregateCampaignId)
      .single();
    if (afterCancel.error) throw afterCancel.error;
    expect(Number(afterCancel.data.reserved_interest_amount)).toBe(300_000);
    expect(afterCancel.data.reservers_count).toBe(1);

    const firstRow = Array.isArray(firstReservation.data)
      ? firstReservation.data[0]
      : firstReservation.data;
    await first.rpc("cancel_reservation", {
      p_reservation_id: firstRow.reservation_id,
    });
  });
});
