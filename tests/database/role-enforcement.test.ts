import { createHmac } from "node:crypto";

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

const PASSWORD = "RoleEnforcement123";
const PNG_BYTES = Uint8Array.from(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
    "base64",
  ),
);
const VIDEO_BYTES = Uint8Array.from([
  0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32, 0x00,
  0x00, 0x00, 0x00, 0x6d, 0x70, 0x34, 0x32, 0x69, 0x73, 0x6f, 0x6d,
]);

type FixtureUser = {
  id: string;
  email: string;
  name: string;
};

type ChildFixtures = {
  rewardTier: { id: string; name: string };
  update: { id: string; title: string };
  milestone: { id: string; title: string };
  teamMember: { id: string; name: string };
};

const service = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const createdUserIds: string[] = [];
const storedObjects: Array<{ bucket: string; path: string }> = [];

let founder: FixtureUser;
let otherFounder: FixtureUser;
let supporter: FixtureUser;
let otherSupporter: FixtureUser;
let suspendedFounder: FixtureUser;
let suspendedSupporter: FixtureUser;
let admin: FixtureUser;
let forgedAdmin: FixtureUser;

let suspendedFounderClient: SupabaseClient;
let suspendedSupporterClient: SupabaseClient;

let founderCampaignId = "";
let otherFounderCampaignId = "";
let moderationCampaignId = "";
let supporterCampaignId = "";
let suspendedFounderCampaignId = "";
let supporterChildren: ChildFixtures;
let founderReservationId = "";
let suspendedReservationId = "";
let suspendedNotificationId = "";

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
  const name = `Role enforcement ${label}`;
  const email = `role-enforcement-${label}-${suffix}@example.test`;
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

async function createCampaign(
  ownerId: string,
  label: string,
  status: "draft" | "submitted" | "active" = "draft",
): Promise<string> {
  const marker = `${label}-${crypto.randomUUID()}`;
  const { data, error } = await service
    .from("campaigns")
    .insert({
      owner_id: ownerId,
      slug: `role-enforcement-${marker}`,
      name: `Role enforcement ${label}`,
      short_description: `Authorization fixture ${marker}`,
      funding_goal: 1_000_000,
      deadline: new Date(Date.now() + 86_400_000).toISOString(),
      status,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

async function createChildFixtures(campaignId: string): Promise<ChildFixtures> {
  const marker = crypto.randomUUID();
  const [tier, update, milestone, teamMember] = await Promise.all([
    service
      .from("reward_tiers")
      .insert({
        campaign_id: campaignId,
        name: `Original tier ${marker}`,
        amount_uzs: 100_000,
        description: "Original reward description",
        estimated_delivery: "2027-01-01",
      })
      .select("id, name")
      .single(),
    service
      .from("campaign_updates")
      .insert({
        campaign_id: campaignId,
        title: `Original update ${marker}`,
        body: "Original update body",
      })
      .select("id, title")
      .single(),
    service
      .from("campaign_milestones")
      .insert({
        campaign_id: campaignId,
        title: `Original milestone ${marker}`,
        deadline: "2027-02-01",
      })
      .select("id, title")
      .single(),
    service
      .from("team_members")
      .insert({
        campaign_id: campaignId,
        name: `Original member ${marker}`,
        role: "Founder",
      })
      .select("id, name")
      .single(),
  ]);

  for (const result of [tier, update, milestone, teamMember]) {
    if (result.error) throw result.error;
  }

  return {
    rewardTier: tier.data!,
    update: update.data!,
    milestone: milestone.data!,
    teamMember: teamMember.data!,
  };
}

async function profileRole(id: string): Promise<string> {
  const { data, error } = await service
    .from("profiles")
    .select("role")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data.role;
}

function decodeBase32(raw: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const input = raw.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const character of input) {
    const value = alphabet.indexOf(character);
    if (value < 0) throw new Error("Invalid TOTP Base32 secret");
    bits += value.toString(2).padStart(5, "0");
  }

  const bytes: number[] = [];
  for (let offset = 0; offset + 8 <= bits.length; offset += 8) {
    bytes.push(Number.parseInt(bits.slice(offset, offset + 8), 2));
  }
  return Buffer.from(bytes);
}

function totpCode(secret: string, timestamp = Date.now()): string {
  const counter = BigInt(Math.floor(timestamp / 30_000));
  const counterBytes = Buffer.alloc(8);
  counterBytes.writeBigUInt64BE(counter);
  const digest = createHmac("sha1", decodeBase32(secret))
    .update(counterBytes)
    .digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);
  return (binary % 1_000_000).toString().padStart(6, "0");
}

async function serviceUpload(
  bucket: string,
  path: string,
  body: Uint8Array,
  contentType: string,
) {
  storedObjects.push({ bucket, path });
  const { error } = await service.storage.from(bucket).upload(path, body, {
    contentType,
    upsert: true,
  });
  if (error) throw error;
}

describe.sequential("role and account-status database boundary", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    otherFounder = await createUser("other-founder", "founder");
    supporter = await createUser("supporter", "supporter");
    otherSupporter = await createUser("other-supporter", "supporter");
    suspendedFounder = await createUser("suspended-founder", "founder");
    suspendedSupporter = await createUser("suspended-supporter", "supporter");
    admin = await createUser("admin", "supporter");
    forgedAdmin = await createUser("forged-admin", "admin");

    const { error: adminSetupError } = await service
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", admin.id);
    if (adminSetupError) throw adminSetupError;

    const { error: verificationSetupError } = await service
      .from("profiles")
      .update({ identity_verified: true })
      .in("id", [founder.id, otherFounder.id, supporter.id]);
    if (verificationSetupError) throw verificationSetupError;

    founderCampaignId = await createCampaign(
      founder.id,
      "founder-active",
      "active",
    );
    otherFounderCampaignId = await createCampaign(
      otherFounder.id,
      "other-founder-active",
      "active",
    );
    moderationCampaignId = await createCampaign(
      founder.id,
      "founder-submitted",
      "submitted",
    );
    supporterCampaignId = await createCampaign(
      supporter.id,
      "legacy-supporter-submitted",
      "submitted",
    );
    suspendedFounderCampaignId = await createCampaign(
      suspendedFounder.id,
      "suspended-founder-draft",
      "draft",
    );
    supporterChildren = await createChildFixtures(supporterCampaignId);

    const { data: founderReservation, error: founderReservationError } =
      await service
        .from("campaign_reservations")
        .insert({
          reservation_ref: `RSV-${crypto.randomUUID()}`,
          campaign_id: otherFounderCampaignId,
          supporter_id: founder.id,
          intended_amount: 100_000,
        })
        .select("id")
        .single();
    if (founderReservationError) throw founderReservationError;
    founderReservationId = founderReservation.id;

    const { data: suspendedReservation, error: suspendedReservationError } =
      await service
        .from("campaign_reservations")
        .insert({
          reservation_ref: `RSV-${crypto.randomUUID()}`,
          campaign_id: founderCampaignId,
          supporter_id: suspendedSupporter.id,
          intended_amount: 125_000,
        })
        .select("id")
        .single();
    if (suspendedReservationError) throw suspendedReservationError;
    suspendedReservationId = suspendedReservation.id;

    const { data: notification, error: notificationError } = await service
      .from("notifications")
      .insert({
        user_id: suspendedSupporter.id,
        type: "announcement",
        title: "Suspension fixture",
        message: "This row must become read-only after suspension.",
      })
      .select("id")
      .single();
    if (notificationError) throw notificationError;
    suspendedNotificationId = notification.id;

    suspendedFounderClient = await signIn(suspendedFounder);
    suspendedSupporterClient = await signIn(suspendedSupporter);

    const { error: suspensionError } = await service
      .from("profiles")
      .update({ status: "suspended" })
      .in("id", [suspendedFounder.id, suspendedSupporter.id]);
    if (suspensionError) throw suspensionError;
  });

  afterAll(async () => {
    for (const { bucket, path } of storedObjects.reverse()) {
      await service.storage.from(bucket).remove([path]);
    }

    const { data: ownedCampaigns } = await service
      .from("campaigns")
      .select("id")
      .in("owner_id", createdUserIds);
    const campaignIds = (ownedCampaigns ?? []).map((row) => row.id);
    if (campaignIds.length > 0) {
      await service
        .from("campaign_reservations")
        .delete()
        .in("campaign_id", campaignIds);
      await service.from("campaigns").delete().in("id", campaignIds);
    }

    if (admin?.id) {
      await service.from("admin_audit_log").delete().eq("admin_id", admin.id);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("reports exact active role and campaign ownership helpers", async () => {
    const founderClient = await signIn(founder);
    const supporterClient = await signIn(supporter);

    const founderResults = await Promise.all([
      founderClient.rpc("is_active_user"),
      founderClient.rpc("is_founder"),
      founderClient.rpc("is_supporter"),
      founderClient.rpc("owns_campaign", {
        p_campaign_id: founderCampaignId,
      }),
      founderClient.rpc("owns_campaign", {
        p_campaign_id: otherFounderCampaignId,
      }),
    ]);
    const supporterResults = await Promise.all([
      supporterClient.rpc("is_active_user"),
      supporterClient.rpc("is_founder"),
      supporterClient.rpc("is_supporter"),
    ]);
    const suspendedResults = await Promise.all([
      suspendedFounderClient.rpc("is_active_user"),
      suspendedFounderClient.rpc("is_founder"),
      suspendedFounderClient.rpc("is_supporter"),
    ]);

    for (const result of [
      ...founderResults,
      ...supporterResults,
      ...suspendedResults,
    ]) {
      expect(result.error).toBeNull();
    }
    expect(founderResults.map((result) => result.data)).toEqual([
      true,
      true,
      false,
      true,
      false,
    ]);
    expect(supporterResults.map((result) => result.data)).toEqual([
      true,
      false,
      true,
    ]);
    expect(suspendedResults.map((result) => result.data)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it("keeps signup metadata and profile updates from minting an admin", async () => {
    expect(await profileRole(forgedAdmin.id)).toBe("supporter");

    const client = await signIn(forgedAdmin);
    const escalation = await client
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", forgedAdmin.id);
    expect(escalation.error).not.toBeNull();
    expect(await profileRole(forgedAdmin.id)).toBe("supporter");
  });

  it("blocks an active supporter from creating a campaign", async () => {
    const client = await signIn(supporter);
    const marker = crypto.randomUUID();
    const attempted = await client
      .from("campaigns")
      .insert({
        owner_id: supporter.id,
        slug: `blocked-supporter-${marker}`,
        name: "Supporter must not create this",
        short_description: "Direct Data API authorization test",
        funding_goal: 1_000_000,
        deadline: new Date(Date.now() + 86_400_000).toISOString(),
        status: "draft",
      })
      .select("id")
      .single();

    if (attempted.data?.id) {
      await service.from("campaigns").delete().eq("id", attempted.data.id);
    }
    expect(attempted.error).not.toBeNull();
    expect(attempted.data).toBeNull();
  });

  it("blocks supporter-owned campaign, child, and media-field changes", async () => {
    const client = await signIn(supporter);
    const originalCampaign = await service
      .from("campaigns")
      .select("name, thumbnail_url, video_url, image_urls")
      .eq("id", supporterCampaignId)
      .single();
    if (originalCampaign.error) throw originalCampaign.error;

    const campaignUpdate = await client
      .from("campaigns")
      .update({
        name: "Unauthorized supporter edit",
        thumbnail_url: "https://private.test/forged-thumbnail.png",
        video_url: "https://private.test/forged-video.mp4",
        image_urls: ["https://private.test/forged-gallery.png"],
      })
      .eq("id", supporterCampaignId)
      .select("id");
    const storedCampaign = await service
      .from("campaigns")
      .select("name, thumbnail_url, video_url, image_urls")
      .eq("id", supporterCampaignId)
      .single();
    await service
      .from("campaigns")
      .update(originalCampaign.data!)
      .eq("id", supporterCampaignId);

    expect(campaignUpdate.error).toBeNull();
    expect(campaignUpdate.data).toEqual([]);
    expect(storedCampaign.data).toEqual(originalCampaign.data);

    const insertAttempts = await Promise.all([
      client
        .from("reward_tiers")
        .insert({
          campaign_id: supporterCampaignId,
          name: "Blocked tier",
          amount_uzs: 200_000,
          description: "Blocked",
          estimated_delivery: "2027-03-01",
        })
        .select("id"),
      client
        .from("campaign_updates")
        .insert({
          campaign_id: supporterCampaignId,
          title: "Blocked update",
          body: "Blocked",
        })
        .select("id"),
      client
        .from("campaign_milestones")
        .insert({
          campaign_id: supporterCampaignId,
          title: "Blocked milestone",
          deadline: "2027-03-01",
        })
        .select("id"),
      client
        .from("team_members")
        .insert({
          campaign_id: supporterCampaignId,
          name: "Blocked member",
          role: "Impostor",
        })
        .select("id"),
    ]);

    for (const attempt of insertAttempts) {
      if (attempt.data && attempt.data.length > 0) {
        const ids = attempt.data.map((row) => row.id);
        for (const table of [
          "reward_tiers",
          "campaign_updates",
          "campaign_milestones",
          "team_members",
        ] as const) {
          await service.from(table).delete().in("id", ids);
        }
      }
      expect(attempt.error).not.toBeNull();
      expect(attempt.data).toBeNull();
    }

    const childUpdates = await Promise.all([
      client
        .from("reward_tiers")
        .update({ name: "Unauthorized tier edit" })
        .eq("id", supporterChildren.rewardTier.id)
        .select("id"),
      client
        .from("campaign_updates")
        .update({ title: "Unauthorized update edit" })
        .eq("id", supporterChildren.update.id)
        .select("id"),
      client
        .from("campaign_milestones")
        .update({ title: "Unauthorized milestone edit" })
        .eq("id", supporterChildren.milestone.id)
        .select("id"),
      client
        .from("team_members")
        .update({ name: "Unauthorized member edit" })
        .eq("id", supporterChildren.teamMember.id)
        .select("id"),
    ]);
    const storedChildren = await Promise.all([
      service
        .from("reward_tiers")
        .select("name")
        .eq("id", supporterChildren.rewardTier.id)
        .single(),
      service
        .from("campaign_updates")
        .select("title")
        .eq("id", supporterChildren.update.id)
        .single(),
      service
        .from("campaign_milestones")
        .select("title")
        .eq("id", supporterChildren.milestone.id)
        .single(),
      service
        .from("team_members")
        .select("name")
        .eq("id", supporterChildren.teamMember.id)
        .single(),
    ]);
    await Promise.all([
      service
        .from("reward_tiers")
        .update({ name: supporterChildren.rewardTier.name })
        .eq("id", supporterChildren.rewardTier.id),
      service
        .from("campaign_updates")
        .update({ title: supporterChildren.update.title })
        .eq("id", supporterChildren.update.id),
      service
        .from("campaign_milestones")
        .update({ title: supporterChildren.milestone.title })
        .eq("id", supporterChildren.milestone.id),
      service
        .from("team_members")
        .update({ name: supporterChildren.teamMember.name })
        .eq("id", supporterChildren.teamMember.id),
    ]);

    for (const attempt of childUpdates) {
      expect(attempt.error).toBeNull();
      expect(attempt.data).toEqual([]);
    }
    expect(storedChildren.map((result) => result.data)).toEqual([
      { name: supporterChildren.rewardTier.name },
      { title: supporterChildren.update.title },
      { title: supporterChildren.milestone.title },
      { name: supporterChildren.teamMember.name },
    ]);

    const childDeletes = await Promise.all([
      client
        .from("reward_tiers")
        .delete()
        .eq("id", supporterChildren.rewardTier.id)
        .select("id"),
      client
        .from("campaign_updates")
        .delete()
        .eq("id", supporterChildren.update.id)
        .select("id"),
      client
        .from("campaign_milestones")
        .delete()
        .eq("id", supporterChildren.milestone.id)
        .select("id"),
      client
        .from("team_members")
        .delete()
        .eq("id", supporterChildren.teamMember.id)
        .select("id"),
    ]);
    for (const deletion of childDeletes) {
      expect(deletion.error).toBeNull();
      expect(deletion.data).toEqual([]);
    }
    const childrenAfterDelete = await Promise.all([
      service
        .from("reward_tiers")
        .select("id")
        .eq("id", supporterChildren.rewardTier.id)
        .single(),
      service
        .from("campaign_updates")
        .select("id")
        .eq("id", supporterChildren.update.id)
        .single(),
      service
        .from("campaign_milestones")
        .select("id")
        .eq("id", supporterChildren.milestone.id)
        .single(),
      service
        .from("team_members")
        .select("id")
        .eq("id", supporterChildren.teamMember.id)
        .single(),
    ]);
    for (const stored of childrenAfterDelete) {
      expect(stored.error).toBeNull();
      expect(stored.data?.id).toBeTruthy();
    }
  });

  it("preserves complete owned campaign and child writes for active founders", async () => {
    const client = await signIn(founder);
    const marker = crypto.randomUUID();
    const campaign = await client
      .from("campaigns")
      .insert({
        owner_id: founder.id,
        slug: `founder-owned-${marker}`,
        name: "Founder-owned draft",
        short_description: "Legitimate founder path",
        funding_goal: 2_000_000,
        deadline: new Date(Date.now() + 172_800_000).toISOString(),
        status: "draft",
      })
      .select("id")
      .single();
    expect(campaign.error).toBeNull();

    const campaignUpdate = await client
      .from("campaigns")
      .update({ name: "Founder-owned draft updated" })
      .eq("id", campaign.data!.id)
      .select("id")
      .single();
    expect(campaignUpdate.error).toBeNull();

    const inserts = await Promise.all([
      client
        .from("reward_tiers")
        .insert({
          campaign_id: campaign.data!.id,
          name: "Founder tier",
          amount_uzs: 100_000,
          description: "Founder reward",
          estimated_delivery: "2027-04-01",
        })
        .select("id")
        .single(),
      client
        .from("campaign_updates")
        .insert({
          campaign_id: campaign.data!.id,
          title: "Founder update",
          body: "Founder update body",
        })
        .select("id")
        .single(),
      client
        .from("campaign_milestones")
        .insert({
          campaign_id: campaign.data!.id,
          title: "Founder milestone",
          deadline: "2027-04-01",
        })
        .select("id")
        .single(),
      client
        .from("team_members")
        .insert({
          campaign_id: campaign.data!.id,
          name: "Founder team member",
          role: "Founder",
        })
        .select("id")
        .single(),
    ]);
    for (const insert of inserts) expect(insert.error).toBeNull();

    const deletes = await Promise.all([
      client
        .from("reward_tiers")
        .delete()
        .eq("id", inserts[0].data!.id)
        .select("id"),
      client
        .from("campaign_updates")
        .delete()
        .eq("id", inserts[1].data!.id)
        .select("id"),
      client
        .from("campaign_milestones")
        .delete()
        .eq("id", inserts[2].data!.id)
        .select("id"),
      client
        .from("team_members")
        .delete()
        .eq("id", inserts[3].data!.id)
        .select("id"),
    ]);
    for (const deletion of deletes) {
      expect(deletion.error).toBeNull();
      expect(deletion.data).toHaveLength(1);
    }

    const campaignDelete = await client
      .from("campaigns")
      .delete()
      .eq("id", campaign.data!.id)
      .select("id");
    expect(campaignDelete.error).toBeNull();
    expect(campaignDelete.data).toHaveLength(1);
  });

  it("blocks a founder from modifying another founder's campaign or children", async () => {
    const client = await signIn(otherFounder);
    const campaignUpdate = await client
      .from("campaigns")
      .update({ name: "Non-owner edit" })
      .eq("id", founderCampaignId)
      .select("id");
    expect(campaignUpdate.error).toBeNull();
    expect(campaignUpdate.data).toEqual([]);

    const childAttempts = await Promise.all([
      client.from("reward_tiers").insert({
        campaign_id: founderCampaignId,
        name: "Non-owner tier",
        amount_uzs: 100_000,
        description: "Blocked",
        estimated_delivery: "2027-05-01",
      }),
      client.from("campaign_updates").insert({
        campaign_id: founderCampaignId,
        title: "Non-owner update",
        body: "Blocked",
      }),
      client.from("campaign_milestones").insert({
        campaign_id: founderCampaignId,
        title: "Non-owner milestone",
        deadline: "2027-05-01",
      }),
      client.from("team_members").insert({
        campaign_id: founderCampaignId,
        name: "Non-owner member",
        role: "Blocked",
      }),
    ]);
    for (const attempt of childAttempts) expect(attempt.error).not.toBeNull();

    const nonOwnerDelete = await client
      .from("reward_tiers")
      .delete()
      .eq("id", supporterChildren.rewardTier.id)
      .select("id");
    const tierAfterDelete = await service
      .from("reward_tiers")
      .select("id")
      .eq("id", supporterChildren.rewardTier.id)
      .single();
    expect(nonOwnerDelete.error).toBeNull();
    expect(nonOwnerDelete.data).toEqual([]);
    expect(tierAfterDelete.error).toBeNull();
  });

  it("blocks every tested campaign write after a founder is suspended", async () => {
    const insert = await suspendedFounderClient.from("campaigns").insert({
      owner_id: suspendedFounder.id,
      slug: `suspended-founder-${crypto.randomUUID()}`,
      name: "Suspended founder insert",
      short_description: "Must fail",
      funding_goal: 1_000_000,
      deadline: new Date(Date.now() + 86_400_000).toISOString(),
      status: "draft",
    });
    expect(insert.error).not.toBeNull();

    const update = await suspendedFounderClient
      .from("campaigns")
      .update({ name: "Suspended founder update" })
      .eq("id", suspendedFounderCampaignId)
      .select("id");
    expect(update.error).toBeNull();
    expect(update.data).toEqual([]);

    const child = await suspendedFounderClient.from("campaign_updates").insert({
      campaign_id: suspendedFounderCampaignId,
      title: "Suspended founder child",
      body: "Must fail",
    });
    expect(child.error).not.toBeNull();
  });

  it("requires supporter role for reservation creation and cancellation", async () => {
    const client = await signIn(founder);
    const creation = await client.rpc("create_reservation", {
      p_campaign_id: otherFounderCampaignId,
      p_intended_amount: 150_000,
      p_reward_tier_id: null,
      p_note: "A founder must not reserve",
    });
    if (creation.data?.[0]?.reservation_id) {
      await service
        .from("campaign_reservations")
        .delete()
        .eq("id", creation.data[0].reservation_id);
    }
    expect(creation.error).not.toBeNull();

    const cancellation = await client.rpc("cancel_reservation", {
      p_reservation_id: founderReservationId,
    });
    const stored = await service
      .from("campaign_reservations")
      .select("status")
      .eq("id", founderReservationId)
      .single();
    if (stored.data?.status !== "active") {
      await service
        .from("campaign_reservations")
        .update({ status: "active", cancelled_at: null })
        .eq("id", founderReservationId);
    }
    expect(cancellation.error).not.toBeNull();
    expect(stored.data?.status).toBe("active");
  });

  it("preserves supporter create, re-reserve, ownership, and cancel behavior", async () => {
    const client = await signIn(supporter);
    const created = await client.rpc("create_reservation", {
      p_campaign_id: founderCampaignId,
      p_intended_amount: 175_000,
      p_reward_tier_id: null,
      p_note: "Initial reservation",
    });
    expect(created.error).toBeNull();

    const refreshed = await client.rpc("create_reservation", {
      p_campaign_id: founderCampaignId,
      p_intended_amount: 200_000,
      p_reward_tier_id: null,
      p_note: "Accepted refreshed terms",
    });
    expect(refreshed.error).toBeNull();
    expect(refreshed.data?.[0]?.reservation_id).toBe(
      created.data?.[0]?.reservation_id,
    );

    const otherClient = await signIn(otherSupporter);
    const otherCancellation = await otherClient.rpc("cancel_reservation", {
      p_reservation_id: created.data![0].reservation_id,
    });
    expect(otherCancellation.error).not.toBeNull();

    const cancellation = await client.rpc("cancel_reservation", {
      p_reservation_id: created.data![0].reservation_id,
    });
    expect(cancellation.error).toBeNull();
    expect(cancellation.data?.status).toBe("cancelled");
  });

  it("allows only the active recipient to mark a notification read", async () => {
    const { data: notification, error: fixtureError } = await service
      .from("notifications")
      .insert({
        user_id: supporter.id,
        type: "announcement",
        title: "Immutable notification content",
        message: "Only the read flag is user-editable.",
      })
      .select("id")
      .single();
    if (fixtureError) throw fixtureError;

    const client = await signIn(supporter);
    const markedRead = await client
      .from("notifications")
      .update({ read: true })
      .eq("id", notification.id)
      .select("read")
      .single();
    expect(markedRead.error).toBeNull();
    expect(markedRead.data?.read).toBe(true);

    const contentEdit = await client
      .from("notifications")
      .update({ title: "User-forged notification" })
      .eq("id", notification.id);
    expect(contentEdit.error).not.toBeNull();

    const stored = await service
      .from("notifications")
      .select("read, title")
      .eq("id", notification.id)
      .single();
    expect(stored.error).toBeNull();
    expect(stored.data).toEqual({
      read: true,
      title: "Immutable notification content",
    });
    await service.from("notifications").delete().eq("id", notification.id);
  });

  it("blocks reservation and notification writes through a suspended session", async () => {
    const creation = await suspendedSupporterClient.rpc("create_reservation", {
      p_campaign_id: founderCampaignId,
      p_intended_amount: 100_000,
      p_reward_tier_id: null,
      p_note: null,
    });
    expect(creation.error).not.toBeNull();

    const cancellation = await suspendedSupporterClient.rpc(
      "cancel_reservation",
      { p_reservation_id: suspendedReservationId },
    );
    const storedReservation = await service
      .from("campaign_reservations")
      .select("status")
      .eq("id", suspendedReservationId)
      .single();
    if (storedReservation.data?.status !== "active") {
      await service
        .from("campaign_reservations")
        .update({ status: "active", cancelled_at: null })
        .eq("id", suspendedReservationId);
    }
    expect(cancellation.error).not.toBeNull();
    expect(storedReservation.data?.status).toBe("active");

    const notification = await suspendedSupporterClient
      .from("notifications")
      .update({ read: true })
      .eq("id", suspendedNotificationId)
      .select("id");
    const storedNotification = await service
      .from("notifications")
      .select("read")
      .eq("id", suspendedNotificationId)
      .single();
    if (storedNotification.data?.read) {
      await service
        .from("notifications")
        .update({ read: false })
        .eq("id", suspendedNotificationId);
    }
    expect(notification.error).toBeNull();
    expect(notification.data).toEqual([]);
    expect(storedNotification.data?.read).toBe(false);
  });

  it("enforces role and status on campaign media and avatar object writes", async () => {
    const founderClient = await signIn(founder);
    const supporterClient = await signIn(supporter);

    const founderImagePath = `${founder.id}/${crypto.randomUUID()}.png`;
    const founderVideoPath = `${founder.id}/${crypto.randomUUID()}.mp4`;
    storedObjects.push(
      { bucket: "campaign-images", path: founderImagePath },
      { bucket: "campaign-videos", path: founderVideoPath },
    );
    const founderImage = await founderClient.storage
      .from("campaign-images")
      .upload(founderImagePath, PNG_BYTES, { contentType: "image/png" });
    const founderVideo = await founderClient.storage
      .from("campaign-videos")
      .upload(founderVideoPath, VIDEO_BYTES, { contentType: "video/mp4" });
    expect(founderImage.error).toBeNull();
    expect(founderVideo.error).toBeNull();

    const founderImageUpdate = await founderClient.storage
      .from("campaign-images")
      .update(founderImagePath, PNG_BYTES, { contentType: "image/png" });
    const founderVideoUpdate = await founderClient.storage
      .from("campaign-videos")
      .update(founderVideoPath, VIDEO_BYTES, { contentType: "video/mp4" });
    expect(founderImageUpdate.error).toBeNull();
    expect(founderVideoUpdate.error).toBeNull();
    const founderImageDelete = await founderClient.storage
      .from("campaign-images")
      .remove([founderImagePath]);
    const founderVideoDelete = await founderClient.storage
      .from("campaign-videos")
      .remove([founderVideoPath]);
    const founderImageAfterDelete = await service.storage
      .from("campaign-images")
      .list(founder.id, {
        search: founderImagePath.split("/").at(-1),
      });
    const founderVideoAfterDelete = await service.storage
      .from("campaign-videos")
      .list(founder.id, {
        search: founderVideoPath.split("/").at(-1),
      });
    expect(founderImageDelete.error).toBeNull();
    expect(founderVideoDelete.error).toBeNull();
    expect(founderImageAfterDelete.error).toBeNull();
    expect(founderVideoAfterDelete.error).toBeNull();
    expect(founderImageAfterDelete.data).toEqual([]);
    expect(founderVideoAfterDelete.data).toEqual([]);

    const supporterImagePath = `${supporter.id}/${crypto.randomUUID()}.png`;
    const supporterVideoPath = `${supporter.id}/${crypto.randomUUID()}.mp4`;
    storedObjects.push(
      { bucket: "campaign-images", path: supporterImagePath },
      { bucket: "campaign-videos", path: supporterVideoPath },
    );
    const supporterImage = await supporterClient.storage
      .from("campaign-images")
      .upload(supporterImagePath, PNG_BYTES, { contentType: "image/png" });
    const supporterVideo = await supporterClient.storage
      .from("campaign-videos")
      .upload(supporterVideoPath, VIDEO_BYTES, { contentType: "video/mp4" });
    expect(supporterImage.error).not.toBeNull();
    expect(supporterVideo.error).not.toBeNull();

    await serviceUpload(
      "campaign-images",
      supporterImagePath,
      PNG_BYTES,
      "image/png",
    );
    await serviceUpload(
      "campaign-videos",
      supporterVideoPath,
      VIDEO_BYTES,
      "video/mp4",
    );
    const supporterImageUpdate = await supporterClient.storage
      .from("campaign-images")
      .update(supporterImagePath, PNG_BYTES, { contentType: "image/png" });
    const supporterVideoUpdate = await supporterClient.storage
      .from("campaign-videos")
      .update(supporterVideoPath, VIDEO_BYTES, { contentType: "video/mp4" });
    const supporterImageDelete = await supporterClient.storage
      .from("campaign-images")
      .remove([supporterImagePath]);
    const supporterVideoDelete = await supporterClient.storage
      .from("campaign-videos")
      .remove([supporterVideoPath]);
    const supporterObjects = await Promise.all([
      service.storage.from("campaign-images").list(supporter.id, {
        search: supporterImagePath.split("/").at(-1),
      }),
      service.storage.from("campaign-videos").list(supporter.id, {
        search: supporterVideoPath.split("/").at(-1),
      }),
    ]);
    expect(supporterImageUpdate.error).not.toBeNull();
    expect(supporterVideoUpdate.error).not.toBeNull();
    expect(supporterImageDelete.error).toBeNull();
    expect(supporterVideoDelete.error).toBeNull();
    for (const stored of supporterObjects) {
      expect(stored.error).toBeNull();
      expect(stored.data).toHaveLength(1);
    }

    const crossUserImagePath = `${otherFounder.id}/${crypto.randomUUID()}.png`;
    storedObjects.push({ bucket: "campaign-images", path: crossUserImagePath });
    const crossUserImage = await founderClient.storage
      .from("campaign-images")
      .upload(crossUserImagePath, PNG_BYTES, { contentType: "image/png" });
    expect(crossUserImage.error).not.toBeNull();

    const crossUserVideoPath = `${otherFounder.id}/${crypto.randomUUID()}.mp4`;
    await serviceUpload(
      "campaign-images",
      crossUserImagePath,
      PNG_BYTES,
      "image/png",
    );
    await serviceUpload(
      "campaign-videos",
      crossUserVideoPath,
      VIDEO_BYTES,
      "video/mp4",
    );
    const crossUserImageUpdate = await founderClient.storage
      .from("campaign-images")
      .update(crossUserImagePath, PNG_BYTES, { contentType: "image/png" });
    const crossUserVideoUpdate = await founderClient.storage
      .from("campaign-videos")
      .update(crossUserVideoPath, VIDEO_BYTES, { contentType: "video/mp4" });
    const crossUserImageDelete = await founderClient.storage
      .from("campaign-images")
      .remove([crossUserImagePath]);
    const crossUserVideoDelete = await founderClient.storage
      .from("campaign-videos")
      .remove([crossUserVideoPath]);
    const crossUserObjects = await Promise.all([
      service.storage.from("campaign-images").list(otherFounder.id, {
        search: crossUserImagePath.split("/").at(-1),
      }),
      service.storage.from("campaign-videos").list(otherFounder.id, {
        search: crossUserVideoPath.split("/").at(-1),
      }),
    ]);
    expect(crossUserImageUpdate.error).not.toBeNull();
    expect(crossUserVideoUpdate.error).not.toBeNull();
    expect(crossUserImageDelete.error).toBeNull();
    expect(crossUserVideoDelete.error).toBeNull();
    for (const stored of crossUserObjects) {
      expect(stored.error).toBeNull();
      expect(stored.data).toHaveLength(1);
    }

    const suspendedImagePath = `${suspendedFounder.id}/${crypto.randomUUID()}.png`;
    await serviceUpload(
      "campaign-images",
      suspendedImagePath,
      PNG_BYTES,
      "image/png",
    );
    const suspendedUpdate = await suspendedFounderClient.storage
      .from("campaign-images")
      .update(suspendedImagePath, PNG_BYTES, { contentType: "image/png" });
    const suspendedInsertPath = `${suspendedFounder.id}/${crypto.randomUUID()}.png`;
    storedObjects.push({
      bucket: "campaign-images",
      path: suspendedInsertPath,
    });
    const suspendedInsert = await suspendedFounderClient.storage
      .from("campaign-images")
      .upload(suspendedInsertPath, PNG_BYTES, { contentType: "image/png" });
    const suspendedDelete = await suspendedFounderClient.storage
      .from("campaign-images")
      .remove([suspendedImagePath]);
    const suspendedImageStillStored = await service.storage
      .from("campaign-images")
      .list(suspendedFounder.id, {
        search: suspendedImagePath.split("/").at(-1),
      });
    expect(suspendedUpdate.error).not.toBeNull();
    expect(suspendedInsert.error).not.toBeNull();
    expect(suspendedDelete.error).toBeNull();
    expect(suspendedImageStillStored.error).toBeNull();
    expect(suspendedImageStillStored.data).toHaveLength(1);

    const supporterAvatarPath = `${supporter.id}/${crypto.randomUUID()}.png`;
    storedObjects.push({ bucket: "avatars", path: supporterAvatarPath });
    const supporterAvatar = await supporterClient.storage
      .from("avatars")
      .upload(supporterAvatarPath, PNG_BYTES, { contentType: "image/png" });
    expect(supporterAvatar.error).toBeNull();
    const supporterAvatarUpdate = await supporterClient.storage
      .from("avatars")
      .update(supporterAvatarPath, PNG_BYTES, { contentType: "image/png" });
    const supporterAvatarDelete = await supporterClient.storage
      .from("avatars")
      .remove([supporterAvatarPath]);
    const supporterAvatarAfterDelete = await service.storage
      .from("avatars")
      .list(supporter.id, {
        search: supporterAvatarPath.split("/").at(-1),
      });
    expect(supporterAvatarUpdate.error).toBeNull();
    expect(supporterAvatarDelete.error).toBeNull();
    expect(supporterAvatarAfterDelete.error).toBeNull();
    expect(supporterAvatarAfterDelete.data).toEqual([]);

    const crossUserAvatarPath = `${otherSupporter.id}/${crypto.randomUUID()}.png`;
    await serviceUpload("avatars", crossUserAvatarPath, PNG_BYTES, "image/png");
    const crossUserAvatarUpdate = await supporterClient.storage
      .from("avatars")
      .update(crossUserAvatarPath, PNG_BYTES, { contentType: "image/png" });
    const crossUserAvatarDelete = await supporterClient.storage
      .from("avatars")
      .remove([crossUserAvatarPath]);
    const crossUserAvatarStillStored = await service.storage
      .from("avatars")
      .list(otherSupporter.id, {
        search: crossUserAvatarPath.split("/").at(-1),
      });
    expect(crossUserAvatarUpdate.error).not.toBeNull();
    expect(crossUserAvatarDelete.error).toBeNull();
    expect(crossUserAvatarStillStored.error).toBeNull();
    expect(crossUserAvatarStillStored.data).toHaveLength(1);

    const suspendedAvatarPath = `${suspendedSupporter.id}/${crypto.randomUUID()}.png`;
    await serviceUpload("avatars", suspendedAvatarPath, PNG_BYTES, "image/png");
    const suspendedAvatarUpdate = await suspendedSupporterClient.storage
      .from("avatars")
      .update(suspendedAvatarPath, PNG_BYTES, { contentType: "image/png" });
    const suspendedAvatarInsertPath = `${suspendedSupporter.id}/${crypto.randomUUID()}.png`;
    storedObjects.push({ bucket: "avatars", path: suspendedAvatarInsertPath });
    const suspendedAvatarInsert = await suspendedSupporterClient.storage
      .from("avatars")
      .upload(suspendedAvatarInsertPath, PNG_BYTES, {
        contentType: "image/png",
      });
    const suspendedAvatarDelete = await suspendedSupporterClient.storage
      .from("avatars")
      .remove([suspendedAvatarPath]);
    const suspendedAvatarStillStored = await service.storage
      .from("avatars")
      .list(suspendedSupporter.id, {
        search: suspendedAvatarPath.split("/").at(-1),
      });
    expect(suspendedAvatarUpdate.error).not.toBeNull();
    expect(suspendedAvatarInsert.error).not.toBeNull();
    expect(suspendedAvatarDelete.error).toBeNull();
    expect(suspendedAvatarStillStored.error).toBeNull();
    expect(suspendedAvatarStillStored.data).toHaveLength(1);
  });

  it("preserves active founder/supporter KYC and blocks suspended KYC writes", async () => {
    for (const fixture of [founder, supporter]) {
      const client = await signIn(fixture);
      const path = `${fixture.id}/${crypto.randomUUID()}.png`;
      storedObjects.push({ bucket: "kyc-documents", path });
      const upload = await client.storage
        .from("kyc-documents")
        .upload(path, PNG_BYTES, { contentType: "image/png" });
      expect(upload.error).toBeNull();

      const metadata = await client.from("kyc_documents").insert({
        profile_id: fixture.id,
        storage_path: path,
        document_type: "passport",
        original_name: "passport.png",
        mime_type: "image/png",
        size_bytes: PNG_BYTES.byteLength,
      });
      expect(metadata.error).toBeNull();

      const submission = await client.rpc("submit_kyc");
      expect(submission.error).toBeNull();
      expect(submission.data?.status).toBe("pending");
    }

    const blockedPath = `${suspendedSupporter.id}/${crypto.randomUUID()}.png`;
    storedObjects.push({ bucket: "kyc-documents", path: blockedPath });
    const blockedUpload = await suspendedSupporterClient.storage
      .from("kyc-documents")
      .upload(blockedPath, PNG_BYTES, { contentType: "image/png" });
    expect(blockedUpload.error).not.toBeNull();

    const blockedMetadata = await suspendedSupporterClient
      .from("kyc_documents")
      .insert({
        profile_id: suspendedSupporter.id,
        storage_path: blockedPath,
        document_type: "passport",
        original_name: "blocked.png",
        mime_type: "image/png",
        size_bytes: PNG_BYTES.byteLength,
      });
    expect(blockedMetadata.error).not.toBeNull();

    const serviceDocumentPath = `${suspendedSupporter.id}/${crypto.randomUUID()}-service-fixture.png`;
    const { error: serviceDocumentError } = await service
      .from("kyc_documents")
      .insert({
        profile_id: suspendedSupporter.id,
        storage_path: serviceDocumentPath,
        document_type: "passport",
        original_name: "service-fixture.png",
        mime_type: "image/png",
        size_bytes: PNG_BYTES.byteLength,
      });
    if (serviceDocumentError) throw serviceDocumentError;

    const blockedSubmission = await suspendedSupporterClient.rpc("submit_kyc");
    expect(blockedSubmission.error?.message).toContain("suspended");
    const storedSubmission = await service
      .from("kyc_verifications")
      .select("profile_id")
      .eq("profile_id", suspendedSupporter.id)
      .maybeSingle();
    expect(storedSubmission.error).toBeNull();
    expect(storedSubmission.data).toBeNull();
  });

  it("blocks ordinary users and malformed campaign owners at the admin boundary", async () => {
    const supporterClient = await signIn(supporter);
    const testimonialMarker = `Role enforcement ${crypto.randomUUID()}`;
    const ordinaryCall = await supporterClient.rpc("admin_get_overview_stats");
    expect(ordinaryCall.error?.message).toContain("forbidden");
    const ordinaryModeration = await supporterClient.rpc(
      "admin_set_campaign_status",
      {
        p_campaign_id: moderationCampaignId,
        p_new_status: "active",
        p_reason: null,
      },
    );
    expect(ordinaryModeration.error?.message).toContain("forbidden");
    const ordinaryTestimonial = await supporterClient
      .from("testimonials")
      .insert({
        name: testimonialMarker,
        role: "Supporter",
        project_supported: "Blocked testimonial fixture",
        feedback: "An ordinary user must not curate testimonials.",
        published: false,
      })
      .select("id")
      .maybeSingle();
    expect(ordinaryTestimonial.error).not.toBeNull();
    const absentOrdinaryTestimonial = await service
      .from("testimonials")
      .select("id")
      .eq("name", testimonialMarker)
      .maybeSingle();
    expect(absentOrdinaryTestimonial.error).toBeNull();
    expect(absentOrdinaryTestimonial.data).toBeNull();
    const unchangedModeration = await service
      .from("campaigns")
      .select("status")
      .eq("id", moderationCampaignId)
      .single();
    expect(unchangedModeration.data?.status).toBe("submitted");

    const adminClient = await signIn(admin);
    const adminCall = await adminClient.rpc("admin_get_overview_stats");
    expect(adminCall.error).toBeNull();
    const adminTestimonial = await adminClient
      .from("testimonials")
      .insert({
        name: testimonialMarker,
        role: "Supporter",
        project_supported: "Admin testimonial fixture",
        feedback: "Created by an authorized admin.",
        published: false,
      })
      .select("id, feedback")
      .single();
    expect(adminTestimonial.error).toBeNull();
    const hiddenTestimonial = await userClient()
      .from("testimonials")
      .select("id")
      .eq("id", adminTestimonial.data!.id)
      .maybeSingle();
    expect(hiddenTestimonial.error).toBeNull();
    expect(hiddenTestimonial.data).toBeNull();
    const updatedTestimonial = await adminClient
      .from("testimonials")
      .update({
        feedback: "Updated by an authorized admin.",
        published: true,
      })
      .eq("id", adminTestimonial.data!.id)
      .select("feedback")
      .single();
    expect(updatedTestimonial.error).toBeNull();
    expect(updatedTestimonial.data?.feedback).toBe(
      "Updated by an authorized admin.",
    );
    const publishedTestimonial = await userClient()
      .from("testimonials")
      .select("id")
      .eq("id", adminTestimonial.data!.id)
      .single();
    expect(publishedTestimonial.error).toBeNull();
    expect(publishedTestimonial.data?.id).toBe(adminTestimonial.data!.id);
    const deletedTestimonial = await adminClient
      .from("testimonials")
      .delete()
      .eq("id", adminTestimonial.data!.id);
    expect(deletedTestimonial.error).toBeNull();
    const absentAdminTestimonial = await service
      .from("testimonials")
      .select("id")
      .eq("id", adminTestimonial.data!.id)
      .maybeSingle();
    expect(absentAdminTestimonial.error).toBeNull();
    expect(absentAdminTestimonial.data).toBeNull();

    const kycReview = await adminClient.rpc("admin_review_kyc", {
      p_profile_id: founder.id,
      p_decision: "verified",
      p_reason: null,
    });
    expect(kycReview.error).toBeNull();
    expect(kycReview.data?.status).toBe("verified");

    const validActivation = await adminClient.rpc("admin_set_campaign_status", {
      p_campaign_id: moderationCampaignId,
      p_new_status: "active",
      p_reason: null,
      // 0037: activation requires the campaign's Telegram invite link.
      p_telegram_link: "https://t.me/+RoleEnforcement1",
    });
    expect(validActivation.error).toBeNull();
    expect(validActivation.data?.status).toBe("active");

    const adminReservation = await adminClient.rpc("create_reservation", {
      p_campaign_id: founderCampaignId,
      p_intended_amount: 100_000,
      p_reward_tier_id: null,
      p_note: "Administrators do not use supporter reservations",
    });
    expect(adminReservation.error?.message).toContain("supporter role");

    const { error: verifiedOwnerSetupError } = await service
      .from("profiles")
      .update({ identity_verified: true })
      .eq("id", supporter.id);
    if (verifiedOwnerSetupError) throw verifiedOwnerSetupError;

    const malformedActivation = await adminClient.rpc(
      "admin_set_campaign_status",
      {
        p_campaign_id: supporterCampaignId,
        p_new_status: "active",
        p_reason: null,
        // Supplied so this case still fails on the OWNER check (0031) rather
        // than on 0037's missing-link check — the assertion below is about the
        // malformed owner, not the channel.
        p_telegram_link: "https://t.me/+RoleEnforcement2",
      },
    );
    const stored = await service
      .from("campaigns")
      .select("status")
      .eq("id", supporterCampaignId)
      .single();
    if (stored.data?.status !== "submitted") {
      await service
        .from("campaigns")
        .update({ status: "submitted" })
        .eq("id", supporterCampaignId);
    }
    expect(malformedActivation.error?.message).toContain("active founder");
    expect(stored.data?.status).toBe("submitted");
  });

  it("preserves conditional admin AAL2 enforcement and active status", async () => {
    const aal2Client = await signIn(admin);
    const beforeEnrollment = await aal2Client.rpc("is_admin");
    expect(beforeEnrollment.error).toBeNull();
    expect(beforeEnrollment.data).toBe(true);

    const enrolled = await aal2Client.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: `role-enforcement-${crypto.randomUUID()}`,
    });
    expect(enrolled.error).toBeNull();
    const factorId = enrolled.data!.id;
    const secret = enrolled.data!.totp.secret;

    const challenge = await aal2Client.auth.mfa.challenge({ factorId });
    expect(challenge.error).toBeNull();
    const verified = await aal2Client.auth.mfa.verify({
      factorId,
      challengeId: challenge.data!.id,
      code: totpCode(secret),
    });
    expect(verified.error).toBeNull();

    const assurance =
      await aal2Client.auth.mfa.getAuthenticatorAssuranceLevel();
    expect(assurance.error).toBeNull();
    expect(assurance.data?.currentLevel).toBe("aal2");
    const aal2Admin = await aal2Client.rpc("is_admin");
    const aal2Operation = await aal2Client.rpc("admin_get_overview_stats");
    expect(aal2Admin.error).toBeNull();
    expect(aal2Admin.data).toBe(true);
    expect(aal2Operation.error).toBeNull();

    const aal1Client = await signIn(admin);
    const aal1Assurance =
      await aal1Client.auth.mfa.getAuthenticatorAssuranceLevel();
    expect(aal1Assurance.error).toBeNull();
    expect(aal1Assurance.data?.currentLevel).toBe("aal1");
    const aal1Admin = await aal1Client.rpc("is_admin");
    const aal1Operation = await aal1Client.rpc("admin_get_overview_stats");
    expect(aal1Admin.error).toBeNull();
    expect(aal1Admin.data).toBe(false);
    expect(aal1Operation.error?.message).toContain("forbidden");

    const { error: suspensionError } = await service
      .from("profiles")
      .update({ status: "suspended" })
      .eq("id", admin.id);
    if (suspensionError) throw suspensionError;
    const suspendedAdmin = await aal2Client.rpc("is_admin");
    const suspendedOperation = await aal2Client.rpc("admin_get_overview_stats");
    expect(suspendedAdmin.error).toBeNull();
    expect(suspendedAdmin.data).toBe(false);
    expect(suspendedOperation.error?.message).toContain("forbidden");
  });
});
