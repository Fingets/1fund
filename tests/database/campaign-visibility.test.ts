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

const PASSWORD = "CampaignVisibility123";
const PUBLIC_STATUSES = ["active", "successful", "ended"] as const;
const ALL_STATUSES = [
  "draft",
  "submitted",
  ...PUBLIC_STATUSES,
  "cancelled",
] as const;

type CampaignStatus = (typeof ALL_STATUSES)[number];
type FixtureUser = {
  id: string;
  email: string;
};
type CampaignFixture = {
  id: string;
  ownerId: string;
  status: CampaignStatus;
  tierId: string;
  name: string;
  category: string;
  fundingGoal: number;
  tierName: string;
  tierDescription: string;
};

const service = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const anonymous = createClient(url, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const createdUserIds: string[] = [];
const campaigns: CampaignFixture[] = [];
let activeOwner: FixtureUser;
let suspendedOwner: FixtureUser;
let otherFounder: FixtureUser;
let supporter: FixtureUser;
let suspendedSupporter: FixtureUser;
let admin: FixtureUser;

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
  const email = `campaign-visibility-${label}-${suffix}@example.test`;
  const { data, error } = await service.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { name: `Campaign visibility ${label}`, role },
  });
  if (error || !data.user) {
    throw error ?? new Error(`Failed to create ${label}`);
  }
  createdUserIds.push(data.user.id);
  return { id: data.user.id, email };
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

async function createCampaignSet(ownerId: string, ownerLabel: string) {
  for (const status of ALL_STATUSES) {
    const marker = `${ownerLabel}-${status}-${crypto.randomUUID()}`;
    const campaignName = `Campaign visibility ${ownerLabel} ${status}`;
    const campaignCategory = `Visibility ${ownerLabel}`;
    const fundingGoal = 1_000_000;
    const tierName = `Tier ${marker}`;
    const tierDescription = `Tier description ${marker}`;
    const { data: campaign, error: campaignError } = await service
      .from("campaigns")
      .insert({
        owner_id: ownerId,
        slug: `campaign-visibility-${marker}`,
        name: campaignName,
        short_description: `Visibility fixture ${marker}`,
        full_description: `Private campaign body ${marker}`,
        category: campaignCategory,
        funding_goal: fundingGoal,
        deadline: new Date(Date.now() + 86_400_000).toISOString(),
        status,
        thumbnail_url: `https://private.test/${marker}/thumbnail.jpg`,
        video_url: `https://private.test/${marker}/video.mp4`,
        image_urls: [`https://private.test/${marker}/gallery.jpg`],
      })
      .select("id")
      .single();
    if (campaignError) throw campaignError;

    const { data: tier, error: tierError } = await service
      .from("reward_tiers")
      .insert({
        campaign_id: campaign.id,
        name: tierName,
        amount_uzs: 100_000,
        description: tierDescription,
        estimated_delivery: "2027-01-01",
        telegram_link: `https://t.me/private-${marker}`,
      })
      .select("id")
      .single();
    if (tierError) throw tierError;

    const [updateResult, milestoneResult, teamResult] = await Promise.all([
      service.from("campaign_updates").insert({
        campaign_id: campaign.id,
        title: `Update ${marker}`,
        body: `Update body ${marker}`,
      }),
      service.from("campaign_milestones").insert({
        campaign_id: campaign.id,
        title: `Milestone ${marker}`,
        deadline: "2027-02-01",
      }),
      service.from("team_members").insert({
        campaign_id: campaign.id,
        name: `Team ${marker}`,
        role: "Founder",
        image_url: `https://private.test/${marker}/team.jpg`,
      }),
    ]);
    for (const result of [updateResult, milestoneResult, teamResult]) {
      if (result.error) throw result.error;
    }

    const { error: reservationError } = await service
      .from("campaign_reservations")
      .insert({
        reservation_ref: `RSV-${crypto.randomUUID()}`,
        campaign_id: campaign.id,
        supporter_id: supporter.id,
        reward_tier_id: tier.id,
        intended_amount: 100_000 + campaigns.length,
      });
    if (reservationError) throw reservationError;

    campaigns.push({
      id: campaign.id,
      ownerId,
      status,
      tierId: tier.id,
      name: campaignName,
      category: campaignCategory,
      fundingGoal,
      tierName,
      tierDescription,
    });
  }
}

function idsForPublicCampaigns() {
  return campaigns
    .filter((campaign) =>
      PUBLIC_STATUSES.includes(
        campaign.status as (typeof PUBLIC_STATUSES)[number],
      ),
    )
    .map((campaign) => campaign.id)
    .sort();
}

function idsForOwner(ownerId: string) {
  return campaigns
    .filter(
      (campaign) =>
        campaign.ownerId === ownerId ||
        PUBLIC_STATUSES.includes(
          campaign.status as (typeof PUBLIC_STATUSES)[number],
        ),
    )
    .map((campaign) => campaign.id)
    .sort();
}

async function campaignIdsVisibleTo(client: SupabaseClient) {
  const { data, error } = await client
    .from("campaigns")
    .select("id")
    .in(
      "id",
      campaigns.map((campaign) => campaign.id),
    );
  expect(error).toBeNull();
  return (data ?? []).map((row) => row.id).sort();
}

async function childCampaignIdsVisibleTo(
  client: SupabaseClient,
  table:
    | "reward_tiers"
    | "campaign_updates"
    | "campaign_milestones"
    | "team_members",
) {
  const { data, error } = await client
    .from(table)
    .select("campaign_id")
    .in(
      "campaign_id",
      campaigns.map((campaign) => campaign.id),
    );
  expect(error).toBeNull();
  return (data ?? []).map((row) => row.campaign_id).sort();
}

describe.sequential("campaign visibility database boundary", () => {
  beforeAll(async () => {
    activeOwner = await createUser("active-owner", "founder");
    suspendedOwner = await createUser("suspended-owner", "founder");
    otherFounder = await createUser("other-founder", "founder");
    supporter = await createUser("supporter", "supporter");
    suspendedSupporter = await createUser("suspended-supporter", "supporter");
    admin = await createUser("admin", "supporter");

    const { error: setupError } = await service
      .from("profiles")
      .update({ status: "suspended" })
      .in("id", [suspendedOwner.id, suspendedSupporter.id]);
    if (setupError) throw setupError;
    const { error: adminError } = await service
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", admin.id);
    if (adminError) throw adminError;

    await createCampaignSet(activeOwner.id, "active-owner");
    await createCampaignSet(suspendedOwner.id, "suspended-owner");
  });

  afterAll(async () => {
    const campaignIds = campaigns.map((campaign) => campaign.id);
    if (campaignIds.length) {
      await service
        .from("campaign_reservations")
        .delete()
        .in("campaign_id", campaignIds);
      await service.from("campaigns").delete().in("id", campaignIds);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("publishes only active, successful, and ended campaigns", async () => {
    const expected = idsForPublicCampaigns();
    expect(await campaignIdsVisibleTo(anonymous)).toEqual(expected);

    for (const actor of [supporter, otherFounder, suspendedSupporter]) {
      expect(await campaignIdsVisibleTo(await signIn(actor))).toEqual(expected);
    }
  });

  it("preserves private reads for each owner and for admins", async () => {
    expect(await campaignIdsVisibleTo(await signIn(activeOwner))).toEqual(
      idsForOwner(activeOwner.id),
    );
    expect(await campaignIdsVisibleTo(await signIn(suspendedOwner))).toEqual(
      idsForOwner(suspendedOwner.id),
    );
    expect(await campaignIdsVisibleTo(await signIn(admin))).toEqual(
      campaigns.map((campaign) => campaign.id).sort(),
    );
  });

  it("applies parent visibility to every campaign content child", async () => {
    for (const table of [
      "reward_tiers",
      "campaign_updates",
      "campaign_milestones",
      "team_members",
    ] as const) {
      expect(await childCampaignIdsVisibleTo(anonymous, table)).toEqual(
        idsForPublicCampaigns(),
      );
      expect(
        await childCampaignIdsVisibleTo(await signIn(otherFounder), table),
      ).toEqual(idsForPublicCampaigns());
      expect(
        await childCampaignIdsVisibleTo(await signIn(activeOwner), table),
      ).toEqual(idsForOwner(activeOwner.id));
      expect(
        await childCampaignIdsVisibleTo(await signIn(suspendedOwner), table),
      ).toEqual(idsForOwner(suspendedOwner.id));
      expect(
        await childCampaignIdsVisibleTo(await signIn(admin), table),
      ).toEqual(campaigns.map((campaign) => campaign.id).sort());
    }
  });

  it("preserves active-owner writes and keeps suspended-owner writes blocked", async () => {
    const activeDraft = campaigns.find(
      (campaign) =>
        campaign.ownerId === activeOwner.id && campaign.status === "draft",
    );
    const suspendedDraft = campaigns.find(
      (campaign) =>
        campaign.ownerId === suspendedOwner.id && campaign.status === "draft",
    );
    expect(activeDraft).toBeDefined();
    expect(suspendedDraft).toBeDefined();

    const activeClient = await signIn(activeOwner);
    const activeWrite = await activeClient
      .from("campaigns")
      .update({ short_description: "Active owner edit remains allowed" })
      .eq("id", activeDraft!.id)
      .select("id")
      .single();
    expect(activeWrite.error).toBeNull();

    const suspendedClient = await signIn(suspendedOwner);
    const suspendedWrite = await suspendedClient
      .from("campaigns")
      .update({ short_description: "Suspended edit must not persist" })
      .eq("id", suspendedDraft!.id)
      .select("id");
    expect(suspendedWrite.error).toBeNull();
    expect(suspendedWrite.data).toEqual([]);

    const stored = await service
      .from("campaigns")
      .select("id, short_description")
      .in("id", [activeDraft!.id, suspendedDraft!.id]);
    expect(stored.error).toBeNull();
    const byId = new Map((stored.data ?? []).map((row) => [row.id, row]));
    expect(byId.get(activeDraft!.id)?.short_description).toBe(
      "Active owner edit remains allowed",
    );
    expect(byId.get(suspendedDraft!.id)?.short_description).not.toBe(
      "Suspended edit must not persist",
    );
  });

  it("keeps reservation writes blocked for a suspended supporter", async () => {
    const publicCampaign = campaigns.find(
      (campaign) =>
        campaign.ownerId === activeOwner.id && campaign.status === "active",
    );
    expect(publicCampaign).toBeDefined();

    const attempted = await (
      await signIn(suspendedSupporter)
    ).rpc("create_reservation", {
      p_campaign_id: publicCampaign!.id,
      p_intended_amount: 150_000,
      p_reward_tier_id: publicCampaign!.tierId,
      p_note: "Suspended write must fail",
    });
    expect(attempted.data).toBeNull();
    expect(attempted.error?.message).toContain("account is suspended");

    const stored = await service
      .from("campaign_reservations")
      .select("id")
      .eq("campaign_id", publicCampaign!.id)
      .eq("supporter_id", suspendedSupporter.id);
    expect(stored.error).toBeNull();
    expect(stored.data).toEqual([]);
  });

  it("keeps aggregates aligned for anonymous, owner, and admin callers", async () => {
    const fixtureIds = campaigns.map((campaign) => campaign.id);
    const assertions: [SupabaseClient, string[]][] = [
      [anonymous, idsForPublicCampaigns()],
      [await signIn(activeOwner), idsForOwner(activeOwner.id)],
      [await signIn(suspendedOwner), idsForOwner(suspendedOwner.id)],
      [await signIn(admin), campaigns.map((campaign) => campaign.id).sort()],
    ];

    for (const [client, expected] of assertions) {
      const view = await client
        .from("campaign_interest_stats")
        .select("campaign_id, reserved_interest_amount")
        .in("campaign_id", fixtureIds);
      expect(view.error).toBeNull();
      expect((view.data ?? []).map((row) => row.campaign_id).sort()).toEqual(
        expected,
      );

      const directRpc = await client
        .rpc("campaign_interest_rollup")
        .in("campaign_id", fixtureIds);
      expect(directRpc.error).toBeNull();
      expect(
        (directRpc.data ?? [])
          .map((row: { campaign_id: string }) => row.campaign_id)
          .sort(),
      ).toEqual(expected);
    }

    const pledgeStats = await anonymous.from("campaign_stats").select("*");
    expect(pledgeStats.data).toBeNull();
    expect(pledgeStats.error).not.toBeNull();
  });

  it("preserves only minimal private-state history for the reservation owner", async () => {
    const anonymousDisplay = await anonymous
      .from("supporter_reservation_display")
      .select("reservation_id");
    expect(anonymousDisplay.data).toBeNull();
    expect(anonymousDisplay.error).not.toBeNull();

    const unrelatedDisplay = await (await signIn(otherFounder))
      .from("supporter_reservation_display")
      .select("reservation_id");
    expect(unrelatedDisplay.error).toBeNull();
    expect(unrelatedDisplay.data).toEqual([]);

    const supporterDisplay = await (
      await signIn(supporter)
    )
      .from("supporter_reservation_display")
      .select(
        "reservation_id, campaign_id, campaign_name, reward_tier_name, reward_tier_telegram_link",
      )
      .in(
        "campaign_id",
        campaigns.map((campaign) => campaign.id),
      );
    expect(supporterDisplay.error).toBeNull();
    expect(supporterDisplay.data).toHaveLength(campaigns.length);
    expect(
      (supporterDisplay.data ?? [])
        .filter((row) => row.reward_tier_telegram_link != null)
        .map((row) => row.campaign_id)
        .sort(),
    ).toEqual(idsForPublicCampaigns());

    const privateCampaign = campaigns.find(
      (campaign) => campaign.status === "cancelled",
    );
    const privateBaseRead = await (await signIn(supporter))
      .from("campaigns")
      .select("id, full_description")
      .eq("id", privateCampaign!.id);
    expect(privateBaseRead.error).toBeNull();
    expect(privateBaseRead.data).toEqual([]);
  });

  it("freezes private-state reservation labels against later owner edits", async () => {
    const privateCampaign = campaigns.find(
      (campaign) =>
        campaign.ownerId === activeOwner.id && campaign.status === "cancelled",
    );
    expect(privateCampaign).toBeDefined();

    const supporterClient = await signIn(supporter);
    const before = await supporterClient
      .from("supporter_reservation_display")
      .select(
        "reservation_id, campaign_name, campaign_category, campaign_funding_goal, reward_tier_id, reward_tier_name, reward_tier_description, reward_tier_amount_uzs",
      )
      .eq("campaign_id", privateCampaign!.id)
      .single();
    expect(before.error).toBeNull();
    expect(before.data).toMatchObject({
      campaign_name: privateCampaign!.name,
      campaign_category: privateCampaign!.category,
      campaign_funding_goal: privateCampaign!.fundingGoal,
      reward_tier_id: privateCampaign!.tierId,
      reward_tier_name: privateCampaign!.tierName,
      reward_tier_description: privateCampaign!.tierDescription,
      reward_tier_amount_uzs: 100_000,
    });

    const snapshotBeforeCancellation = await supporterClient
      .from("campaign_reservations")
      .select("display_snapshot_captured_at")
      .eq("id", before.data!.reservation_id)
      .single();
    expect(snapshotBeforeCancellation.error).toBeNull();

    const ownerClient = await signIn(activeOwner);
    const campaignEdit = await ownerClient
      .from("campaigns")
      .update({
        name: "Private edit must stay private",
        category: "Private edited category",
        funding_goal: 9_000_000,
      })
      .eq("id", privateCampaign!.id);
    expect(campaignEdit.error).toBeNull();
    const tierEdit = await ownerClient
      .from("reward_tiers")
      .update({
        name: "Private edited tier",
        description: "Private edited tier description",
        amount_uzs: 900_000,
      })
      .eq("id", privateCampaign!.tierId);
    expect(tierEdit.error).toBeNull();

    const blockedSnapshotEdit = await supporterClient
      .from("campaign_reservations")
      .update({ campaign_name_snapshot: "Supporter-forged snapshot" })
      .eq("id", before.data!.reservation_id)
      .select("id");
    expect(blockedSnapshotEdit.error).not.toBeNull();
    expect(blockedSnapshotEdit.data).toBeNull();

    const cancellation = await supporterClient.rpc("cancel_reservation", {
      p_reservation_id: before.data!.reservation_id,
    });
    expect(cancellation.error).toBeNull();

    const snapshotAfterCancellation = await supporterClient
      .from("campaign_reservations")
      .select("display_snapshot_captured_at")
      .eq("id", before.data!.reservation_id)
      .single();
    expect(snapshotAfterCancellation.error).toBeNull();
    expect(snapshotAfterCancellation.data?.display_snapshot_captured_at).toBe(
      snapshotBeforeCancellation.data?.display_snapshot_captured_at,
    );

    const frozen = await supporterClient
      .from("supporter_reservation_display")
      .select(
        "campaign_name, campaign_category, campaign_funding_goal, reward_tier_id, reward_tier_name, reward_tier_description, reward_tier_amount_uzs, reward_tier_telegram_link",
      )
      .eq("campaign_id", privateCampaign!.id)
      .single();
    expect(frozen.error).toBeNull();
    expect(frozen.data).toMatchObject({
      campaign_name: privateCampaign!.name,
      campaign_category: privateCampaign!.category,
      campaign_funding_goal: privateCampaign!.fundingGoal,
      reward_tier_id: privateCampaign!.tierId,
      reward_tier_name: privateCampaign!.tierName,
      reward_tier_description: privateCampaign!.tierDescription,
      reward_tier_amount_uzs: 100_000,
      reward_tier_telegram_link: null,
    });

    const blockedCampaignDelete = await ownerClient
      .from("campaigns")
      .delete()
      .eq("id", privateCampaign!.id);
    expect(blockedCampaignDelete.error).not.toBeNull();
  });

  it("refreshes the snapshot only when the supporter explicitly re-reserves", async () => {
    const publicCampaign = campaigns.find(
      (campaign) =>
        campaign.ownerId === activeOwner.id && campaign.status === "active",
    );
    expect(publicCampaign).toBeDefined();

    const supporterClient = await signIn(supporter);
    const before = await supporterClient
      .from("campaign_reservations")
      .select("id, reservation_ref, display_snapshot_captured_at")
      .eq("campaign_id", publicCampaign!.id)
      .eq("status", "active")
      .single();
    expect(before.error).toBeNull();

    const ownerClient = await signIn(activeOwner);
    const campaignEdit = await ownerClient
      .from("campaigns")
      .update({ name: "Accepted re-reservation campaign terms" })
      .eq("id", publicCampaign!.id);
    expect(campaignEdit.error).toBeNull();
    const tierEdit = await ownerClient
      .from("reward_tiers")
      .update({
        name: "Accepted re-reservation tier terms",
        amount_uzs: 125_000,
      })
      .eq("id", publicCampaign!.tierId);
    expect(tierEdit.error).toBeNull();

    const refreshed = await supporterClient.rpc("create_reservation", {
      p_campaign_id: publicCampaign!.id,
      p_intended_amount: 150_000,
      p_reward_tier_id: publicCampaign!.tierId,
      p_note: "I accept the refreshed terms",
    });
    expect(refreshed.error).toBeNull();
    expect(refreshed.data?.[0]).toMatchObject({
      reservation_id: before.data!.id,
      reservation_ref: before.data!.reservation_ref,
    });

    const after = await supporterClient
      .from("campaign_reservations")
      .select("display_snapshot_captured_at")
      .eq("id", before.data!.id)
      .single();
    expect(after.error).toBeNull();
    expect(
      new Date(after.data!.display_snapshot_captured_at).getTime(),
    ).toBeGreaterThan(
      new Date(before.data!.display_snapshot_captured_at).getTime(),
    );

    const display = await supporterClient
      .from("supporter_reservation_display")
      .select(
        "intended_amount, campaign_name, reward_tier_id, reward_tier_name, reward_tier_amount_uzs",
      )
      .eq("campaign_id", publicCampaign!.id)
      .single();
    expect(display.error).toBeNull();
    expect(display.data).toMatchObject({
      intended_amount: 150_000,
      campaign_name: "Accepted re-reservation campaign terms",
      reward_tier_id: publicCampaign!.tierId,
      reward_tier_name: "Accepted re-reservation tier terms",
      reward_tier_amount_uzs: 125_000,
    });
  });

  it("stores a complete custom-amount snapshot without a reward tier", async () => {
    const publicCampaign = campaigns.find(
      (campaign) =>
        campaign.ownerId === activeOwner.id && campaign.status === "active",
    );
    expect(publicCampaign).toBeDefined();

    const supporterClient = await signIn(supporter);
    const refreshed = await supporterClient.rpc("create_reservation", {
      p_campaign_id: publicCampaign!.id,
      p_intended_amount: 175_000,
      p_reward_tier_id: null,
      p_note: "Custom amount without a reward",
    });
    expect(refreshed.error).toBeNull();

    const stored = await supporterClient
      .from("campaign_reservations")
      .select(
        "reward_tier_id, reward_tier_id_snapshot, reward_tier_name_snapshot, reward_tier_description_snapshot, reward_tier_estimated_delivery_snapshot, reward_tier_amount_uzs_snapshot",
      )
      .eq("campaign_id", publicCampaign!.id)
      .eq("status", "active")
      .single();
    expect(stored.error).toBeNull();
    expect(stored.data).toEqual({
      reward_tier_id: null,
      reward_tier_id_snapshot: null,
      reward_tier_name_snapshot: null,
      reward_tier_description_snapshot: null,
      reward_tier_estimated_delivery_snapshot: null,
      reward_tier_amount_uzs_snapshot: null,
    });
  });

  it("scopes tier invite links to owners, admins, and matching reservations", async () => {
    const activeOwnerPrivate = await (await signIn(activeOwner))
      .from("reward_tier_private_details")
      .select("campaign_id, telegram_link");
    expect(activeOwnerPrivate.error).toBeNull();
    expect(
      (activeOwnerPrivate.data ?? []).map((row) => row.campaign_id).sort(),
    ).toEqual(
      campaigns
        .filter((campaign) => campaign.ownerId === activeOwner.id)
        .map((campaign) => campaign.id)
        .sort(),
    );

    const supporterPrivate = await (await signIn(supporter))
      .from("reward_tier_private_details")
      .select("tier_id, telegram_link");
    expect(supporterPrivate.error).toBeNull();
    expect(supporterPrivate.data).toEqual([]);

    const adminPrivate = await (await signIn(admin))
      .from("reward_tier_private_details")
      .select("tier_id, telegram_link");
    expect(adminPrivate.error).toBeNull();
    expect(adminPrivate.data).toHaveLength(campaigns.length);

    const ownerBaseColumn = await (await signIn(activeOwner))
      .from("reward_tiers")
      .select("id, telegram_link")
      .eq("id", campaigns[0].tierId);
    expect(ownerBaseColumn.data).toBeNull();
    expect(ownerBaseColumn.error).not.toBeNull();
  });

  it("keeps catalogue and detail-shaped nested reads functional", async () => {
    const publicCampaign = campaigns.find(
      (campaign) => campaign.status === "active",
    );
    const privateCampaign = campaigns.find(
      (campaign) => campaign.status === "draft",
    );
    expect(publicCampaign).toBeDefined();
    expect(privateCampaign).toBeDefined();

    const publicDetail = await anonymous
      .from("campaigns")
      .select(
        "id, slug, thumbnail_url, video_url, image_urls, reward_tiers(id), campaign_updates(id), campaign_milestones(id), team_members(id)",
      )
      .eq("id", publicCampaign!.id)
      .single();
    expect(publicDetail.error).toBeNull();
    expect(publicDetail.data?.reward_tiers).toHaveLength(1);
    expect(publicDetail.data?.campaign_updates).toHaveLength(1);
    expect(publicDetail.data?.campaign_milestones).toHaveLength(1);
    expect(publicDetail.data?.team_members).toHaveLength(1);

    const privateDetail = await anonymous
      .from("campaigns")
      .select("id, reward_tiers(id), campaign_updates(id)")
      .eq("id", privateCampaign!.id);
    expect(privateDetail.error).toBeNull();
    expect(privateDetail.data).toEqual([]);
  });

  it("never exposes a tier Telegram invite through the public tier table", async () => {
    const publicTier = campaigns.find(
      (campaign) => campaign.status === "active",
    );
    expect(publicTier).toBeDefined();
    const { data, error } = await anonymous
      .from("reward_tiers")
      .select("id, telegram_link")
      .eq("id", publicTier!.tierId);

    expect(data).toBeNull();
    expect(error).not.toBeNull();
  });

  it("preserves snapshotted tier identity after the source tier is deleted", async () => {
    const privateCampaign = campaigns.find(
      (campaign) =>
        campaign.ownerId === activeOwner.id && campaign.status === "cancelled",
    );
    expect(privateCampaign).toBeDefined();

    const ownerClient = await signIn(activeOwner);
    const deletion = await ownerClient
      .from("reward_tiers")
      .delete()
      .eq("id", privateCampaign!.tierId);
    expect(deletion.error).toBeNull();

    const supporterClient = await signIn(supporter);
    const stored = await supporterClient
      .from("campaign_reservations")
      .select("reward_tier_id, reward_tier_id_snapshot")
      .eq("campaign_id", privateCampaign!.id)
      .single();
    expect(stored.error).toBeNull();
    expect(stored.data).toEqual({
      reward_tier_id: null,
      reward_tier_id_snapshot: privateCampaign!.tierId,
    });

    const display = await supporterClient
      .from("supporter_reservation_display")
      .select(
        "reward_tier_id, reward_tier_name, reward_tier_description, reward_tier_amount_uzs, reward_tier_telegram_link",
      )
      .eq("campaign_id", privateCampaign!.id)
      .single();
    expect(display.error).toBeNull();
    expect(display.data).toEqual({
      reward_tier_id: privateCampaign!.tierId,
      reward_tier_name: privateCampaign!.tierName,
      reward_tier_description: privateCampaign!.tierDescription,
      reward_tier_amount_uzs: 100_000,
      reward_tier_telegram_link: null,
    });
  });
});
