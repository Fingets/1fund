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

const PASSWORD = "LegacyFinance123";

type FixtureUser = {
  id: string;
  email: string;
  name: string;
};

const service = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const createdUserIds: string[] = [];
const createdPledgeIds: string[] = [];

let founder: FixtureUser;
let supporter: FixtureUser;
let otherSupporter: FixtureUser;
let campaignId = "";
let reservationId = "";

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
  const name = `Legacy finance ${label}`;
  const email = `legacy-finance-${label}-${suffix}@example.test`;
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

async function insertFixturePledge(amount: number): Promise<string> {
  const { data, error } = await service
    .from("pledges")
    .insert({
      backer_id: supporter.id,
      campaign_id: campaignId,
      amount,
      status: "authorized",
      txn_ref: `TXN-FIXTURE-${crypto.randomUUID()}`,
    })
    .select("id")
    .single();
  if (error) throw error;
  createdPledgeIds.push(data.id);
  return data.id;
}

describe.sequential("legacy finance shutdown", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    supporter = await createUser("supporter", "supporter");
    otherSupporter = await createUser("other-supporter", "supporter");

    const marker = crypto.randomUUID();
    const { data: campaign, error: campaignError } = await service
      .from("campaigns")
      .insert({
        owner_id: founder.id,
        slug: `legacy-finance-${marker}`,
        name: "Legacy finance fixture campaign",
        short_description: "Finance shutdown authorization test",
        funding_goal: 5_000_000,
        deadline: new Date(Date.now() + 86_400_000).toISOString(),
        status: "active",
      })
      .select("id")
      .single();
    if (campaignError) throw campaignError;
    campaignId = campaign.id;

    const { data: reservation, error: reservationError } = await service
      .from("campaign_reservations")
      .insert({
        reservation_ref: `RSV-${crypto.randomUUID()}`,
        campaign_id: campaignId,
        supporter_id: otherSupporter.id,
        intended_amount: 250_000,
      })
      .select("id")
      .single();
    if (reservationError) throw reservationError;
    reservationId = reservation.id;
  });

  afterAll(async () => {
    if (createdPledgeIds.length > 0) {
      await service.from("pledges").delete().in("id", createdPledgeIds);
    }
    if (reservationId) {
      await service
        .from("campaign_reservations")
        .delete()
        .eq("id", reservationId);
    }
    if (campaignId) {
      await service.from("campaigns").delete().eq("id", campaignId);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("blocks direct pledge insertion by an ordinary authenticated supporter", async () => {
    const client = await signIn(supporter);
    const attempted = await client
      .from("pledges")
      .insert({
        backer_id: supporter.id,
        campaign_id: campaignId,
        amount: 1_000_000,
        status: "authorized",
        txn_ref: `TXN-BLOCKED-${crypto.randomUUID()}`,
      })
      .select("id")
      .maybeSingle();

    expect(attempted.error).not.toBeNull();
    expect(attempted.data).toBeNull();

    const stored = await service
      .from("pledges")
      .select("id")
      .eq("campaign_id", campaignId);
    expect(stored.data).toEqual([]);
  });

  it("blocks legacy create_pledge RPC execution", async () => {
    const client = await signIn(supporter);
    const result = await client.rpc("create_pledge", {
      p_campaign_id: campaignId,
      p_amount: 1_000_000,
    });

    expect(result.error).not.toBeNull();

    const stored = await service
      .from("pledges")
      .select("id")
      .eq("campaign_id", campaignId);
    expect(stored.data).toEqual([]);
  });

  it("blocks create_xazna_invoice RPC execution regardless of the payment flag", async () => {
    const client = await signIn(supporter);
    const result = await client.rpc("create_xazna_invoice", {
      p_campaign_id: campaignId,
      p_amount_minor: 100_000_00,
    });

    expect(result.error).not.toBeNull();

    const stored = await service
      .from("xazna_invoices")
      .select("id")
      .eq("campaign_id", campaignId);
    expect(stored.data).toEqual([]);
  });

  it("keeps xazna_apply_payment service-role-only", async () => {
    const client = await signIn(supporter);
    const result = await client.rpc("xazna_apply_payment", {
      p_invoice: "INV-does-not-exist",
      p_amount_minor: 100_000_00,
      p_xazna_transaction_id: "forged-transaction",
    });

    expect(result.error).not.toBeNull();
  });

  it("blocks direct status and transaction-reference manipulation on an existing pledge", async () => {
    const pledgeId = await insertFixturePledge(500_000);
    const original = await service
      .from("pledges")
      .select("status, txn_ref")
      .eq("id", pledgeId)
      .single();
    if (original.error) throw original.error;

    const client = await signIn(supporter);
    const attempted = await client
      .from("pledges")
      .update({ status: "captured", txn_ref: "TXN-FORGED-CAPTURE" })
      .eq("id", pledgeId)
      .select("id");

    const stored = await service
      .from("pledges")
      .select("status, txn_ref")
      .eq("id", pledgeId)
      .single();

    expect(attempted.error).not.toBeNull();
    expect(attempted.data).toBeNull();
    expect(stored.data).toEqual(original.data);
  });

  it("keeps reservation-based aggregates free of legacy pledge inflation", async () => {
    const before = await service
      .from("campaign_interest_stats")
      .select("reserved_interest_amount, reservers_count")
      .eq("campaign_id", campaignId)
      .single();
    if (before.error) throw before.error;

    await insertFixturePledge(9_000_000);

    const after = await service
      .from("campaign_interest_stats")
      .select("reserved_interest_amount, reservers_count")
      .eq("campaign_id", campaignId)
      .single();
    if (after.error) throw after.error;

    expect(after.data).toEqual(before.data);
    expect(Number(before.data.reserved_interest_amount)).toBe(250_000);
    expect(before.data.reservers_count).toBe(1);
  });

  it("preserves the reservation flow after the finance shutdown", async () => {
    const client = await signIn(supporter);
    const created = await client.rpc("create_reservation", {
      p_campaign_id: campaignId,
      p_intended_amount: 300_000,
      p_reward_tier_id: null,
      p_note: "Reservation still works after finance shutdown",
    });
    expect(created.error).toBeNull();
    expect(created.data?.[0]?.reservation_id).toBeTruthy();

    const cancellation = await client.rpc("cancel_reservation", {
      p_reservation_id: created.data![0].reservation_id,
    });
    expect(cancellation.error).toBeNull();
    expect(cancellation.data?.status).toBe("cancelled");
  });
});
