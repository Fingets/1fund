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

const PASSWORD = "TransactionalUpdate123";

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
  const name = `Transactional update ${label}`;
  const email = `transactional-update-${label}-${suffix}@example.test`;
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

// Matches the app's canonical conversion exactly (0036,
// campaign_deadline_from_date: midnight of date+1 in Asia/Tashkent, i.e.
// 19:00 UTC on the selected date) so a deadline round-tripped through a
// date-only edit payload compares equal to what's stored — a fixture
// deadline computed any other way would make every "unchanged" edit look
// like a change to update_campaign_v1's economic-term lock.
function deadlineDateString(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 86_400_000)
    .toISOString()
    .slice(0, 10);
}
function tashkentEndOfDayDeadline(daysFromNow: number): string {
  return `${deadlineDateString(daysFromNow)}T19:00:00.000Z`;
}

async function createCampaignFixture(
  ownerId: string,
  status: "draft" | "submitted" | "active",
  overrides: Record<string, unknown> = {},
) {
  const marker = crypto.randomUUID();
  const { data, error } = await service
    .from("campaigns")
    .insert({
      owner_id: ownerId,
      slug: `transactional-update-${marker}`,
      name: `Update fixture ${marker}`,
      short_description: "Original short description",
      full_description: "Original full description",
      category: "Tech",
      funding_type: "reward",
      funding_goal: 1_000_000,
      deadline: tashkentEndOfDayDeadline(30),
      status,
      image_urls: [],
      tags: ["original"],
      ...overrides,
    })
    .select("id, slug, updated_at")
    .single();
  if (error) throw error;
  createdCampaignIds.push(data.id);
  return data;
}

function editPayload(
  campaignId: string,
  expectedUpdatedAt: string,
  overrides: Record<string, unknown> = {},
) {
  return {
    campaign_id: campaignId,
    expected_updated_at: expectedUpdatedAt,
    name: "Updated name",
    short_description: "Updated short description",
    full_description: "Updated full description",
    category: "Tech",
    funding_goal: 1_000_000,
    deadline: deadlineDateString(30),
    video_url: null,
    image_urls: [],
    tags: ["updated"],
    risks: null,
    milestones: [],
    team_members: [],
    ...overrides,
  };
}

describe.sequential("transactional campaign update", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    otherFounder = await createUser("other-founder", "founder");
    supporter = await createUser("supporter", "supporter");
    suspendedFounder = await createUser("suspended-founder", "founder");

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

  it("lets an active founder edit their own draft campaign, including economic fields", async () => {
    const campaign = await createCampaignFixture(founder.id, "draft");
    const client = await signIn(founder);

    const newDeadline = deadlineDateString(90);
    const payload = editPayload(campaign.id, campaign.updated_at, {
      funding_goal: 2_000_000,
      deadline: newDeadline,
      milestones: [
        {
          title: "Design done",
          description: null,
          deadline: newDeadline,
          completion: 10,
        },
      ],
      team_members: [
        {
          name: "Jane Doe",
          role: "CEO",
          description: null,
          image_url: null,
          twitter_url: null,
          linkedin_url: null,
        },
      ],
    });

    const result = await client.rpc("update_campaign_v1", { payload });
    expect(result.error).toBeNull();
    const row = Array.isArray(result.data) ? result.data[0] : result.data;
    expect(row.slug).toBe(campaign.slug);
    expect(new Date(row.updated_at).getTime()).toBeGreaterThan(
      new Date(campaign.updated_at).getTime(),
    );

    const stored = await service
      .from("campaigns")
      .select("name, funding_goal, deadline")
      .eq("id", campaign.id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.name).toBe("Updated name");
    expect(Number(stored.data.funding_goal)).toBe(2_000_000);

    const milestones = await service
      .from("campaign_milestones")
      .select("title, completion")
      .eq("campaign_id", campaign.id);
    if (milestones.error) throw milestones.error;
    expect(milestones.data).toHaveLength(1);
    expect(milestones.data[0].completion).toBe(10);

    const team = await service
      .from("team_members")
      .select("name")
      .eq("campaign_id", campaign.id);
    if (team.error) throw team.error;
    expect(team.data).toHaveLength(1);
  });

  it("blocks a non-owner, a supporter, and a suspended founder", async () => {
    const campaign = await createCampaignFixture(founder.id, "draft");

    const otherFounderClient = await signIn(otherFounder);
    const nonOwnerAttempt = await otherFounderClient.rpc("update_campaign_v1", {
      payload: editPayload(campaign.id, campaign.updated_at),
    });
    expect(nonOwnerAttempt.error?.message).toContain("forbidden");

    const supporterClient = await signIn(supporter);
    const supporterAttempt = await supporterClient.rpc("update_campaign_v1", {
      payload: editPayload(campaign.id, campaign.updated_at),
    });
    expect(supporterAttempt.error?.message).toContain("forbidden");

    const suspendedCampaign = await createCampaignFixture(
      suspendedFounder.id,
      "draft",
    );
    const suspendedAttempt = await suspendedFounderClient.rpc(
      "update_campaign_v1",
      {
        payload: editPayload(
          suspendedCampaign.id,
          suspendedCampaign.updated_at,
        ),
      },
    );
    expect(suspendedAttempt.error?.message).toContain("forbidden");

    const stored = await service
      .from("campaigns")
      .select("name")
      .eq("id", campaign.id)
      .single();
    expect(stored.data?.name).not.toBe("Updated name");
  });

  it("rolls back an invalid milestone and leaves the campaign row untouched", async () => {
    const campaign = await createCampaignFixture(founder.id, "draft");
    const client = await signIn(founder);

    const payload = editPayload(campaign.id, campaign.updated_at, {
      name: "Should not persist",
      milestones: [
        { title: "", description: null, deadline: "2027-01-01", completion: 0 },
      ],
    });

    const result = await client.rpc("update_campaign_v1", { payload });
    expect(result.error?.message).toContain("validation:");

    const stored = await service
      .from("campaigns")
      .select("name, updated_at")
      .eq("id", campaign.id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.name).not.toBe("Should not persist");
    expect(stored.data.updated_at).toBe(campaign.updated_at);
  });

  it("rejects a stale expected_updated_at with a conflict and preserves the newer data", async () => {
    const campaign = await createCampaignFixture(founder.id, "draft");
    const client = await signIn(founder);

    const firstEdit = await client.rpc("update_campaign_v1", {
      payload: editPayload(campaign.id, campaign.updated_at, {
        name: "First edit wins",
      }),
    });
    expect(firstEdit.error).toBeNull();

    // Second caller still has the ORIGINAL (now stale) updated_at.
    const staleEdit = await client.rpc("update_campaign_v1", {
      payload: editPayload(campaign.id, campaign.updated_at, {
        name: "Second edit should not land",
      }),
    });
    expect(staleEdit.error).not.toBeNull();
    expect(staleEdit.error?.message).toContain("conflict:");

    const stored = await service
      .from("campaigns")
      .select("name")
      .eq("id", campaign.id)
      .single();
    if (stored.error) throw stored.error;
    expect(stored.data.name).toBe("First edit wins");
  });

  it("enforces the economic-term lock outside draft and allows unchanged values", async () => {
    const campaign = await createCampaignFixture(founder.id, "submitted");
    const client = await signIn(founder);

    const changedGoal = await client.rpc("update_campaign_v1", {
      payload: editPayload(campaign.id, campaign.updated_at, {
        funding_goal: 9_999_999,
      }),
    });
    expect(changedGoal.error?.message).toContain("validation:");

    const changedDeadline = await client.rpc("update_campaign_v1", {
      payload: editPayload(campaign.id, campaign.updated_at, {
        deadline: new Date(Date.now() + 400 * 86_400_000)
          .toISOString()
          .slice(0, 10),
      }),
    });
    expect(changedDeadline.error?.message).toContain("validation:");

    // Same funding_goal/deadline as stored, but other fields change — allowed.
    const stored = await service
      .from("campaigns")
      .select("funding_goal, deadline")
      .eq("id", campaign.id)
      .single();
    if (stored.error) throw stored.error;
    const unchangedEconomics = await client.rpc("update_campaign_v1", {
      payload: editPayload(campaign.id, campaign.updated_at, {
        name: "Content-only edit while submitted",
        funding_goal: Number(stored.data.funding_goal),
        deadline: (stored.data.deadline as string).slice(0, 10),
      }),
    });
    expect(unchangedEconomics.error).toBeNull();

    const after = await service
      .from("campaigns")
      .select("name, funding_goal")
      .eq("id", campaign.id)
      .single();
    if (after.error) throw after.error;
    expect(after.data.name).toBe("Content-only edit while submitted");
    expect(Number(after.data.funding_goal)).toBe(
      Number(stored.data.funding_goal),
    );
  });
});
