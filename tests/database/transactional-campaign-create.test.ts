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

const PASSWORD = "TransactionalCreate123";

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
let suspendedFounder: FixtureUser;
let suspendedFounderClient: SupabaseClient;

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
  const name = `Transactional create ${label}`;
  const email = `transactional-create-${label}-${suffix}@example.test`;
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

function validPayload(overrides: Record<string, unknown> = {}) {
  const marker = crypto.randomUUID();
  return {
    name: `Valid Campaign ${marker}`,
    short_description: "A short description of the campaign",
    full_description: "A longer description of the campaign",
    category: "Technology",
    funding_goal: 5_000_000,
    deadline: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
    video_url: null,
    image_urls: [],
    tags: ["tag-one"],
    risks: null,
    reward_tiers: [
      {
        name: "Early Bird",
        amount_uzs: 100_000,
        description: "Thanks for the early support",
        estimated_delivery: new Date(Date.now() + 60 * 86_400_000)
          .toISOString()
          .slice(0, 10),
        quantity_limit: 50,
        is_popular: true,
        telegram_link: null,
      },
    ],
    milestones: [],
    team_members: [],
    ...overrides,
  };
}

async function countCampaignsNamed(name: string): Promise<number> {
  const { data, error } = await service
    .from("campaigns")
    .select("id")
    .eq("name", name);
  if (error) throw error;
  return data?.length ?? 0;
}

describe.sequential("transactional campaign creation", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    otherFounder = await createUser("other-founder", "founder");
    supporter = await createUser("supporter", "supporter");
    suspendedFounder = await createUser("suspended-founder", "founder");

    const { error: verifyError } = await service
      .from("profiles")
      .update({ identity_verified: true })
      .in("id", [founder.id, otherFounder.id]);
    if (verifyError) throw verifyError;

    suspendedFounderClient = await signIn(suspendedFounder);
    const { error: suspendError } = await service
      .from("profiles")
      .update({ status: "suspended" })
      .eq("id", suspendedFounder.id);
    if (suspendError) throw suspendError;
  });

  afterAll(async () => {
    if (createdCampaignIds.length > 0) {
      await service.from("campaigns").delete().in("id", createdCampaignIds);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("lets an active founder create a campaign with tiers, milestones, and team atomically", async () => {
    const client = await signIn(founder);
    const payload = validPayload({
      milestones: [
        {
          title: "Prototype ready",
          description: "First working prototype",
          deadline: new Date(Date.now() + 45 * 86_400_000)
            .toISOString()
            .slice(0, 10),
        },
      ],
      team_members: [
        {
          name: "Jane Doe",
          role: "Founder & CEO",
          description: null,
          image_url: null,
          twitter_url: null,
          linkedin_url: null,
        },
      ],
    });

    const result = await client.rpc("create_campaign_v1", { payload });
    expect(result.error).toBeNull();
    const row = Array.isArray(result.data) ? result.data[0] : result.data;
    expect(row?.slug).toBeTruthy();
    expect(["active", "submitted"]).toContain(row?.status);
    createdCampaignIds.push(row.campaign_id);

    const stored = await service
      .from("campaigns")
      .select(
        "id, owner_id, name, slug, status, created_at, funding_goal, category",
      )
      .eq("id", row.campaign_id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.owner_id).toBe(founder.id);
    expect(stored.data.slug).toBe(row.slug);
    expect(stored.data.status).toBe(row.status);
    expect(stored.data.category).toBe("Technology");
    // "Audit" for a founder self-service write is the row's own
    // owner_id/created_at attribution — no separate admin-style audit log
    // exists for non-admin actions (ADR-013).
    expect(stored.data.created_at).toBeTruthy();
    expect(
      Date.now() - new Date(stored.data.created_at).getTime(),
    ).toBeLessThan(60_000);

    const tiers = await service
      .from("reward_tiers")
      .select("name, amount_uzs, is_popular, slots_taken, sort_order")
      .eq("campaign_id", row.campaign_id);
    if (tiers.error) throw tiers.error;
    expect(tiers.data).toHaveLength(1);
    expect(tiers.data[0].name).toBe("Early Bird");
    expect(tiers.data[0].is_popular).toBe(true);
    expect(tiers.data[0].slots_taken).toBe(0);

    const milestones = await service
      .from("campaign_milestones")
      .select("title, completion")
      .eq("campaign_id", row.campaign_id);
    if (milestones.error) throw milestones.error;
    expect(milestones.data).toHaveLength(1);
    expect(milestones.data[0].completion).toBe(0);

    const team = await service
      .from("team_members")
      .select("name, role")
      .eq("campaign_id", row.campaign_id);
    if (team.error) throw team.error;
    expect(team.data).toHaveLength(1);
    expect(team.data[0].name).toBe("Jane Doe");
  });

  it("blocks a supporter and a suspended founder from creating a campaign", async () => {
    const supporterClient = await signIn(supporter);
    const supporterAttempt = await supporterClient.rpc("create_campaign_v1", {
      payload: validPayload(),
    });
    expect(supporterAttempt.error).not.toBeNull();
    expect(supporterAttempt.error?.message).toContain("forbidden");

    const suspendedAttempt = await suspendedFounderClient.rpc(
      "create_campaign_v1",
      { payload: validPayload() },
    );
    expect(suspendedAttempt.error).not.toBeNull();
    expect(suspendedAttempt.error?.message).toContain("forbidden");
  });

  it("rejects an invalid milestone and leaves no partial campaign behind", async () => {
    const client = await signIn(founder);
    const marker = crypto.randomUUID();
    const name = `Rollback Test ${marker}`;
    const payload = validPayload({
      name,
      milestones: [
        { title: "", description: null, deadline: "2027-01-01" }, // invalid: empty title
      ],
    });

    const result = await client.rpc("create_campaign_v1", { payload });
    expect(result.error).not.toBeNull();
    expect(result.error?.message).toContain("validation:");
    expect(await countCampaignsNamed(name)).toBe(0);
  });

  it("rejects an invalid reward tier and leaves no partial campaign behind", async () => {
    const client = await signIn(founder);
    const marker = crypto.randomUUID();
    const name = `Rollback Test Tier ${marker}`;
    const payload = validPayload({
      name,
      reward_tiers: [
        {
          name: "Bad tier",
          amount_uzs: -100, // invalid: must be > 0
          description: "desc",
          estimated_delivery: "2027-01-01",
          quantity_limit: null,
          is_popular: false,
          telegram_link: null,
        },
      ],
    });

    const result = await client.rpc("create_campaign_v1", { payload });
    expect(result.error).not.toBeNull();
    expect(result.error?.message).toContain("validation:");
    expect(await countCampaignsNamed(name)).toBe(0);
  });

  it("rejects an invalid team member and leaves no partial campaign behind", async () => {
    const client = await signIn(founder);
    const marker = crypto.randomUUID();
    const name = `Rollback Test Team ${marker}`;
    const payload = validPayload({
      name,
      team_members: [
        {
          name: "No Role",
          role: "",
          description: null,
          image_url: null,
          twitter_url: null,
          linkedin_url: null,
        }, // invalid: empty role
      ],
    });

    const result = await client.rpc("create_campaign_v1", { payload });
    expect(result.error).not.toBeNull();
    expect(result.error?.message).toContain("validation:");
    expect(await countCampaignsNamed(name)).toBe(0);
  });

  it("requires at least one reward tier and rejects more than one 'most popular' tier", async () => {
    const client = await signIn(founder);

    const noTiers = validPayload({ reward_tiers: [] });
    const noTiersResult = await client.rpc("create_campaign_v1", {
      payload: noTiers,
    });
    expect(noTiersResult.error?.message).toContain("validation:");

    const twoPopular = validPayload({
      reward_tiers: [
        {
          name: "Tier A",
          amount_uzs: 100_000,
          description: "desc",
          estimated_delivery: "2027-01-01",
          quantity_limit: null,
          is_popular: true,
          telegram_link: null,
        },
        {
          name: "Tier B",
          amount_uzs: 200_000,
          description: "desc",
          estimated_delivery: "2027-01-01",
          quantity_limit: null,
          is_popular: true,
          telegram_link: null,
        },
      ],
    });
    const twoPopularResult = await client.rpc("create_campaign_v1", {
      payload: twoPopular,
    });
    expect(twoPopularResult.error?.message).toContain("validation:");
  });

  it("generates a collision-safe slug across two different owners", async () => {
    const founderClient = await signIn(founder);
    const otherFounderClient = await signIn(otherFounder);
    const sharedName = `Collision Test ${crypto.randomUUID()}`;

    const first = await founderClient.rpc("create_campaign_v1", {
      payload: validPayload({ name: sharedName }),
    });
    expect(first.error).toBeNull();
    const firstRow = Array.isArray(first.data) ? first.data[0] : first.data;
    createdCampaignIds.push(firstRow.campaign_id);

    const second = await otherFounderClient.rpc("create_campaign_v1", {
      payload: validPayload({ name: sharedName }),
    });
    expect(second.error).toBeNull();
    const secondRow = Array.isArray(second.data) ? second.data[0] : second.data;
    createdCampaignIds.push(secondRow.campaign_id);

    expect(secondRow.slug).not.toBe(firstRow.slug);
    expect(secondRow.slug.startsWith(firstRow.slug)).toBe(true);
  });
});
