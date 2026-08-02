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

const PASSWORD = "StorageHardening123";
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
const PDF_BYTES = Uint8Array.from(
  Buffer.from("%PDF-1.4\n%mock kyc fixture\n", "utf8"),
);
// One byte over the avatars bucket's 2 MiB file_size_limit (0024).
const OVERSIZED_AVATAR_BYTES = new Uint8Array(2 * 1024 * 1024 + 1);

type FixtureUser = {
  id: string;
  email: string;
  name: string;
};

const service = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const createdUserIds: string[] = [];
const storedObjects: Array<{ bucket: string; path: string }> = [];
const createdCampaignIds: string[] = [];

let founder: FixtureUser;
let supporter: FixtureUser;
let otherSupporter: FixtureUser;
let admin: FixtureUser;

function userClient(): SupabaseClient {
  return createClient(url!, anonKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function anonClient(): SupabaseClient {
  return createClient(url!, anonKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function createUser(
  label: string,
  metadataRole: string,
): Promise<FixtureUser> {
  const suffix = crypto.randomUUID();
  const name = `Storage hardening ${label}`;
  const email = `storage-hardening-${label}-${suffix}@example.test`;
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

describe.sequential("storage policy hardening", () => {
  beforeAll(async () => {
    founder = await createUser("founder", "founder");
    supporter = await createUser("supporter", "supporter");
    otherSupporter = await createUser("other-supporter", "supporter");
    admin = await createUser("admin", "supporter");

    const { error: adminSetupError } = await service
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", admin.id);
    if (adminSetupError) throw adminSetupError;
  });

  afterAll(async () => {
    for (const { bucket, path } of storedObjects.reverse()) {
      await service.storage.from(bucket).remove([path]);
    }
    if (createdCampaignIds.length > 0) {
      await service.from("campaigns").delete().in("id", createdCampaignIds);
    }
    for (const id of createdUserIds.reverse()) {
      await service.auth.admin.deleteUser(id);
    }
  });

  it("blocks anonymous listing on every active bucket", async () => {
    const anon = anonClient();
    const fixtures: Array<[string, Uint8Array, string]> = [
      ["campaign-images", PNG_BYTES, "image/png"],
      ["campaign-videos", VIDEO_BYTES, "video/mp4"],
      ["avatars", PNG_BYTES, "image/png"],
      ["kyc-documents", PDF_BYTES, "application/pdf"],
    ];
    for (const [bucket, body, contentType] of fixtures) {
      const ext = contentType.split("/")[1];
      const path = `${founder.id}/${crypto.randomUUID()}.${ext}`;
      await serviceUpload(bucket, path, body, contentType);

      // The object genuinely exists (service, which bypasses Storage RLS
      // entirely, can see it) ...
      const asService = await service.storage
        .from(bucket)
        .list(founder.id, { search: path.split("/").at(-1) });
      expect(asService.data).toHaveLength(1);

      // ... but an anonymous caller's list() is RLS-filtered to zero rows,
      // not errored — the same silent-filter shape used elsewhere in this
      // suite, not a missing grant.
      const asAnon = await anon.storage
        .from(bucket)
        .list(founder.id, { search: path.split("/").at(-1) });
      expect(asAnon.error).toBeNull();
      expect(asAnon.data).toEqual([]);
    }
  });

  it("rejects an object whose extension does not match an allowed type", async () => {
    const founderClient = await signIn(founder);
    const supporterClient = await signIn(supporter);

    const badImagePath = `${founder.id}/${crypto.randomUUID()}.txt`;
    const badImage = await founderClient.storage
      .from("campaign-images")
      .upload(badImagePath, PNG_BYTES, { contentType: "image/png" });
    expect(badImage.error).not.toBeNull();

    const badVideoPath = `${founder.id}/${crypto.randomUUID()}.exe`;
    const badVideo = await founderClient.storage
      .from("campaign-videos")
      .upload(badVideoPath, VIDEO_BYTES, { contentType: "video/mp4" });
    expect(badVideo.error).not.toBeNull();

    const badAvatarPath = `${supporter.id}/${crypto.randomUUID()}.html`;
    const badAvatar = await supporterClient.storage
      .from("avatars")
      .upload(badAvatarPath, PNG_BYTES, { contentType: "image/png" });
    expect(badAvatar.error).not.toBeNull();
  });

  it("rejects a disallowed MIME type at the bucket level", async () => {
    const founderClient = await signIn(founder);
    const supporterClient = await signIn(supporter);

    const cases: Array<[SupabaseClient, string, string]> = [
      [
        founderClient,
        "campaign-images",
        `${founder.id}/${crypto.randomUUID()}.png`,
      ],
      [
        founderClient,
        "campaign-videos",
        `${founder.id}/${crypto.randomUUID()}.mp4`,
      ],
      [
        supporterClient,
        "avatars",
        `${supporter.id}/${crypto.randomUUID()}.png`,
      ],
      [
        supporterClient,
        "kyc-documents",
        `${supporter.id}/${crypto.randomUUID()}.png`,
      ],
    ];
    for (const [client, bucket, path] of cases) {
      const result = await client.storage
        .from(bucket)
        .upload(path, PNG_BYTES, { contentType: "text/plain" });
      expect(result.error).not.toBeNull();
    }
  });

  it("rejects an upload past the bucket's file size limit", async () => {
    const supporterClient = await signIn(supporter);
    const path = `${supporter.id}/${crypto.randomUUID()}.png`;
    const result = await supporterClient.storage
      .from("avatars")
      .upload(path, OVERSIZED_AVATAR_BYTES, { contentType: "image/png" });
    expect(result.error).not.toBeNull();
  });

  it("rejects an object path with no owner-folder segment", async () => {
    const founderClient = await signIn(founder);
    const supporterClient = await signIn(supporter);

    const cases: Array<[SupabaseClient, string, string, Uint8Array, string]> = [
      [
        founderClient,
        "campaign-images",
        `${crypto.randomUUID()}.png`,
        PNG_BYTES,
        "image/png",
      ],
      [
        founderClient,
        "campaign-videos",
        `${crypto.randomUUID()}.mp4`,
        VIDEO_BYTES,
        "video/mp4",
      ],
      [
        supporterClient,
        "avatars",
        `${crypto.randomUUID()}.png`,
        PNG_BYTES,
        "image/png",
      ],
      [
        supporterClient,
        "kyc-documents",
        `${crypto.randomUUID()}.pdf`,
        PDF_BYTES,
        "application/pdf",
      ],
    ];
    for (const [client, bucket, path, body, contentType] of cases) {
      const result = await client.storage
        .from(bucket)
        .upload(path, body, { contentType });
      expect(result.error).not.toBeNull();
    }
  });

  it("scopes KYC document reads to the owner and the admin reviewer", async () => {
    const path = `${supporter.id}/${Date.now()}-passport-fixture.pdf`;
    await serviceUpload("kyc-documents", path, PDF_BYTES, "application/pdf");

    const ownerClient = await signIn(supporter);
    const ownerRead = await ownerClient.storage
      .from("kyc-documents")
      .createSignedUrl(path, 60);
    expect(ownerRead.error).toBeNull();
    expect(ownerRead.data?.signedUrl).toBeTruthy();

    const adminClient = await signIn(admin);
    const adminRead = await adminClient.storage
      .from("kyc-documents")
      .createSignedUrl(path, 60);
    expect(adminRead.error).toBeNull();
    expect(adminRead.data?.signedUrl).toBeTruthy();

    const peerClient = await signIn(otherSupporter);
    const peerRead = await peerClient.storage
      .from("kyc-documents")
      .createSignedUrl(path, 60);
    expect(peerRead.error).not.toBeNull();

    const anonRead = await anonClient()
      .storage.from("kyc-documents")
      .createSignedUrl(path, 60);
    expect(anonRead.error).not.toBeNull();
  });

  it("gates discovery of public campaign media through campaign visibility, not the bucket", async () => {
    const objectPath = `${founder.id}/${crypto.randomUUID()}.png`;
    await serviceUpload("campaign-images", objectPath, PNG_BYTES, "image/png");
    const publicUrl = service.storage
      .from("campaign-images")
      .getPublicUrl(objectPath).data.publicUrl;

    const marker = crypto.randomUUID();
    const { data: campaign, error: campaignError } = await service
      .from("campaigns")
      .insert({
        owner_id: founder.id,
        slug: `storage-hardening-${marker}`,
        name: "Storage hardening draft fixture",
        short_description: "Draft campaign referencing a real storage object",
        funding_goal: 1_000_000,
        deadline: new Date(Date.now() + 86_400_000).toISOString(),
        status: "draft",
        image_urls: [publicUrl],
      })
      .select("id")
      .single();
    if (campaignError) throw campaignError;
    createdCampaignIds.push(campaign.id);

    // The reference is gated: an anonymous reader cannot discover the URL
    // through the (private, draft) campaign row — the existing campaign-
    // visibility boundary (0029), unchanged by this migration.
    const anonCampaignRead = await anonClient()
      .from("campaigns")
      .select("id, image_urls")
      .eq("id", campaign.id)
      .maybeSingle();
    expect(anonCampaignRead.error).toBeNull();
    expect(anonCampaignRead.data).toBeNull();

    // Known limitation, documented rather than fixed in this PR (media/
    // delivery redesign is out of scope): the bucket is public, so a URL
    // already captured before the campaign went private remains directly
    // fetchable. Storage RLS cannot express this without moving the bucket
    // private and reissuing every existing public URL as signed.
    const directFetch = await fetch(publicUrl);
    expect(directFetch.status).toBe(200);
    await directFetch.body?.cancel();
  });

  it("preserves owner upload/read/delete for an active founder", async () => {
    const founderClient = await signIn(founder);
    const path = `${founder.id}/${crypto.randomUUID()}.png`;
    storedObjects.push({ bucket: "campaign-images", path });

    const upload = await founderClient.storage
      .from("campaign-images")
      .upload(path, PNG_BYTES, { contentType: "image/png" });
    expect(upload.error).toBeNull();

    const read = await founderClient.storage
      .from("campaign-images")
      .list(founder.id, { search: path.split("/").at(-1) });
    expect(read.error).toBeNull();
    expect(read.data).toHaveLength(1);

    const remove = await founderClient.storage
      .from("campaign-images")
      .remove([path]);
    expect(remove.error).toBeNull();
    const afterDelete = await service.storage
      .from("campaign-images")
      .list(founder.id, { search: path.split("/").at(-1) });
    expect(afterDelete.data).toEqual([]);
  });
});
