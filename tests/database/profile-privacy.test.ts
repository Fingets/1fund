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

const PASSWORD = "ProfileTest123";
const PRIVATE_PHONE = "+998900001122";
const PRIVATE_LOCATION = "private-profile-location";

type FixtureUser = {
  id: string;
  email: string;
  name: string;
};

const service = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const anonymous = createClient(url, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const createdUserIds: string[] = [];
let founder: FixtureUser;
let draftFounder: FixtureUser;
let supporter: FixtureUser;
let suspended: FixtureUser;
let admin: FixtureUser;
let campaignId = "";
let campaignSlug = "";
let draftCampaignId = "";
let draftCampaignSlug = "";

function userClient(): SupabaseClient {
  return createClient(url!, anonKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function createUser(
  label: string,
  role: "founder" | "supporter",
): Promise<FixtureUser> {
  const suffix = crypto.randomUUID();
  const name = `Profile privacy ${label}`;
  const email = `profile-privacy-${label}-${suffix}@example.test`;
  const { data, error } = await service.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { name, role },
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

async function readProfileAsService(id: string) {
  const { data, error } = await service
    .from("profiles")
    .select("id, role, status, name, phone, location, identity_verified")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

describe.sequential("profile privacy database boundary", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    draftFounder = await createUser("draft-founder", "founder");
    supporter = await createUser("supporter", "supporter");
    suspended = await createUser("suspended", "supporter");
    admin = await createUser("admin", "supporter");

    const { error: founderProfileError } = await service
      .from("profiles")
      .update({
        phone: PRIVATE_PHONE,
        location: PRIVATE_LOCATION,
        identity_verified: true,
      })
      .eq("id", founder.id);
    if (founderProfileError) throw founderProfileError;

    const { error: roleSetupError } = await service
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", admin.id);
    if (roleSetupError) throw roleSetupError;

    const { error: suspendedSetupError } = await service
      .from("profiles")
      .update({ status: "suspended" })
      .eq("id", suspended.id);
    if (suspendedSetupError) throw suspendedSetupError;

    campaignSlug = `profile-privacy-${crypto.randomUUID()}`;
    const { data: campaign, error: campaignError } = await service
      .from("campaigns")
      .insert({
        owner_id: founder.id,
        slug: campaignSlug,
        name: "Public profile privacy campaign",
        short_description: "Database integration fixture",
        funding_goal: 1_000_000,
        deadline: new Date(Date.now() + 86_400_000).toISOString(),
        status: "active",
      })
      .select("id")
      .single();
    if (campaignError) throw campaignError;
    campaignId = campaign.id;

    draftCampaignSlug = `profile-privacy-draft-${crypto.randomUUID()}`;
    const { data: draftCampaign, error: draftCampaignError } = await service
      .from("campaigns")
      .insert({
        owner_id: draftFounder.id,
        slug: draftCampaignSlug,
        name: "Private draft profile campaign",
        short_description: "Database integration fixture",
        funding_goal: 1_000_000,
        deadline: new Date(Date.now() + 86_400_000).toISOString(),
        status: "draft",
      })
      .select("id")
      .single();
    if (draftCampaignError) throw draftCampaignError;
    draftCampaignId = draftCampaign.id;

    const { error: reservationError } = await service
      .from("campaign_reservations")
      .insert({
        reservation_ref: `RSV-${crypto.randomUUID()}`,
        campaign_id: campaignId,
        supporter_id: supporter.id,
        intended_amount: 100_000,
      });
    if (reservationError) throw reservationError;
  });

  afterAll(async () => {
    if (campaignId) {
      await service
        .from("campaign_reservations")
        .delete()
        .eq("campaign_id", campaignId);
      await service.from("campaigns").delete().eq("id", campaignId);
    }
    if (draftCampaignId) {
      await service.from("campaigns").delete().eq("id", draftCampaignId);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("denies anonymous access to the base profiles table", async () => {
    const { data, error } = await anonymous
      .from("profiles")
      .select("id, phone, location");

    expect(data).toBeNull();
    expect(error).not.toBeNull();
  });

  it("exposes exactly the approved public founder fields", async () => {
    const { data, error } = await anonymous
      .from("public_profiles")
      .select("*")
      .eq("id", founder.id)
      .single();

    expect(error).toBeNull();
    expect(Object.keys(data ?? {}).sort()).toEqual([
      "id",
      "identity_verified",
      "name",
    ]);
    expect(data).toEqual({
      id: founder.id,
      name: founder.name,
      identity_verified: true,
    });

    const directRpc = await anonymous.rpc("public_profile_rows");
    expect(directRpc.error).toBeNull();
    const directFounder = (directRpc.data ?? []).find(
      (profile: { id: string | null }) => profile.id === founder.id,
    );
    expect(Object.keys(directFounder ?? {}).sort()).toEqual([
      "id",
      "identity_verified",
      "name",
    ]);

    const privateColumn = await anonymous
      .from("public_profiles")
      .select("phone")
      .eq("id", founder.id);
    expect(privateColumn.error).not.toBeNull();
  });

  it("does not publicly enumerate supporters, admins, or suspended users", async () => {
    const { data, error } = await anonymous
      .from("public_profiles")
      .select("id")
      .in("id", [draftFounder.id, supporter.id, suspended.id, admin.id]);

    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("lets an active founder resolve their own draft preview profile", async () => {
    const client = await signIn(draftFounder);
    const campaign = await client
      .from("campaigns")
      .select("owner_id")
      .eq("slug", draftCampaignSlug)
      .single();
    expect(campaign.error).toBeNull();

    const profile = await client
      .from("public_profiles")
      .select("id, name, identity_verified")
      .eq("id", campaign.data?.owner_id ?? "")
      .single();
    expect(profile.error).toBeNull();
    expect(profile.data).toEqual({
      id: draftFounder.id,
      name: draftFounder.name,
      identity_verified: false,
    });
  });

  it("allows an owner to read their complete profile", async () => {
    const client = await signIn(founder);
    const { data, error } = await client
      .from("profiles")
      .select("id, phone, location, role, status")
      .eq("id", founder.id)
      .single();

    expect(error).toBeNull();
    expect(data).toMatchObject({
      id: founder.id,
      phone: PRIVATE_PHONE,
      location: PRIVATE_LOCATION,
      role: "founder",
      status: "active",
    });
  });

  it("prevents another normal user from reading private profile data", async () => {
    const client = await signIn(supporter);
    const { data, error } = await client
      .from("profiles")
      .select("id, phone, location")
      .eq("id", founder.id);

    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("keeps ordinary owner edits but rejects privileged columns", async () => {
    const client = await signIn(founder);
    const temporaryName = `${founder.name} updated`;
    const allowed = await client
      .from("profiles")
      .update({ name: temporaryName })
      .eq("id", founder.id)
      .select("name")
      .single();
    expect(allowed.error).toBeNull();
    expect(allowed.data?.name).toBe(temporaryName);

    for (const patch of [
      { role: "admin" },
      { status: "suspended" },
      { identity_verified: false },
    ]) {
      const { error } = await client
        .from("profiles")
        .update(patch)
        .eq("id", founder.id);
      expect(error).not.toBeNull();
    }

    const restored = await client
      .from("profiles")
      .update({ name: founder.name })
      .eq("id", founder.id);
    expect(restored.error).toBeNull();

    const stored = await readProfileAsService(founder.id);
    expect(stored).toMatchObject({
      role: "founder",
      status: "active",
      identity_verified: true,
    });
  });

  it("lets a suspended user read their row but prevents profile writes", async () => {
    const client = await signIn(suspended);
    const read = await client
      .from("profiles")
      .select("id, status, phone")
      .eq("id", suspended.id)
      .single();
    expect(read.error).toBeNull();
    expect(read.data?.status).toBe("suspended");

    const attemptedName = `${suspended.name} should not persist`;
    await client
      .from("profiles")
      .update({ name: attemptedName })
      .eq("id", suspended.id);
    const stored = await readProfileAsService(suspended.id);
    expect(stored.name).toBe(suspended.name);
  });

  it("allows an authorized admin to read another user's private row", async () => {
    const client = await signIn(admin);
    const { data, error } = await client
      .from("profiles")
      .select("id, phone, location")
      .eq("id", founder.id)
      .single();

    expect(error).toBeNull();
    expect(data).toMatchObject({
      id: founder.id,
      phone: PRIVATE_PHONE,
      location: PRIVATE_LOCATION,
    });

    const nested = await client
      .from("campaigns")
      .select("id, owner:profiles!campaigns_owner_id_fkey(id, phone, location)")
      .eq("id", campaignId)
      .single();
    expect(nested.error).toBeNull();
    expect(nested.data?.owner).toMatchObject({
      id: founder.id,
      phone: PRIVATE_PHONE,
      location: PRIVATE_LOCATION,
    });
  });

  it("preserves public campaign founder resolution without private data", async () => {
    const campaign = await anonymous
      .from("campaigns")
      .select("owner_id, slug")
      .eq("slug", campaignSlug)
      .single();
    expect(campaign.error).toBeNull();

    const profile = await anonymous
      .from("public_profiles")
      .select("id, name, identity_verified")
      .eq("id", campaign.data?.owner_id ?? "")
      .single();
    expect(profile.error).toBeNull();
    expect(profile.data).toEqual({
      id: founder.id,
      name: founder.name,
      identity_verified: true,
    });
  });

  it("exposes supporter names only to owners of related campaigns", async () => {
    const founderClient = await signIn(founder);
    const ownerRead = await founderClient
      .from("reservation_supporter_profiles")
      .select("id, name")
      .eq("id", supporter.id)
      .single();
    expect(ownerRead.error).toBeNull();
    expect(ownerRead.data).toEqual({
      id: supporter.id,
      name: supporter.name,
    });

    const supporterClient = await signIn(supporter);
    const unrelatedRead = await supporterClient
      .from("reservation_supporter_profiles")
      .select("id, name")
      .eq("id", supporter.id);
    expect(unrelatedRead.error).toBeNull();
    expect(unrelatedRead.data).toEqual([]);

    const anonymousRead = await anonymous
      .from("reservation_supporter_profiles")
      .select("id, name");
    expect(anonymousRead.data).toBeNull();
    expect(anonymousRead.error).not.toBeNull();
  });

  it("preserves the aggregate registered-supporter count", async () => {
    const { data, error } = await anonymous.rpc(
      "public_registered_supporter_count",
    );
    expect(error).toBeNull();
    expect(Number(data)).toBe(2);
  });
});
