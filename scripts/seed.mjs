/**
 * Seed the Supabase database from the mock JSON (E2.0).
 *
 * Run: node --env-file=.env.local scripts/seed.mjs   (or: yarn seed)
 *
 * - Creates real Supabase Auth users (email_confirm) so logins work; the
 *   handle_new_user trigger creates each profile (role/name from metadata).
 * - Merges mock/projects.json (7 campaigns) + mock/founderProjects.json (rich
 *   content for 1-5) into one campaigns tree; maps the founder name -> owner.
 * - Converts reward tier slotsLeft -> slots_taken; seeds a representative pledge
 *   set (Michael backs campaigns 1,2,3,4,7,8) so campaign_stats shows funding.
 * - Idempotent: clears the app tables and re-inserts; reuses existing auth users.
 *
 * All seeded users share the password "password123".
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
  );
  process.exit(1);
}

// ── destructive-run guard ─────────────────────────────────────────────────────
// This script WIPES the app tables of whatever project the env points at.
// It runs freely only against the known dev project. Any other target (or
// NODE_ENV=production) requires an explicit, ref-specific override so the
// override value can never be cargo-culted from one environment to another.
const DEV_PROJECT_REF = "jgyxwxdazihmmlgvjhxh";
let projectRef;
try {
  const host = new URL(url).hostname;
  // Hosted Supabase: <ref>.supabase.co — otherwise (self-hosted) use the host.
  projectRef = host.endsWith(".supabase.co") ? host.split(".")[0] : host;
} catch {
  projectRef = url;
}
const overrideToken = `I_UNDERSTAND_THIS_WIPES_${projectRef}`;
const isDevTarget =
  projectRef === DEV_PROJECT_REF && process.env.NODE_ENV !== "production";
if (!isDevTarget && process.env.SEED_ALLOW_DESTRUCTIVE !== overrideToken) {
  console.error(
    [
      "",
      "!!! SEED REFUSED — DESTRUCTIVE OPERATION BLOCKED !!!",
      "",
      `Target Supabase project ref: ${projectRef}`,
      `Known dev project ref:       ${DEV_PROJECT_REF}`,
      process.env.NODE_ENV === "production"
        ? "NODE_ENV is 'production'."
        : "The target does not match the known dev project.",
      "",
      "This script CLEARS ALL APP TABLES on the target project before",
      "re-inserting demo data. If you really intend to wipe this project, run",
      "again with:",
      "",
      `  SEED_ALLOW_DESTRUCTIVE=${overrideToken}`,
      "",
    ].join("\n"),
  );
  process.exit(1);
}
console.log(`Seeding Supabase project: ${projectRef} (${url})`);

const db = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const projects = read("mock/projects.json");
const founderProjects = read("mock/founderProjects.json");
const pledgesMock = read("mock/supporterPledges.json").pledges;
const testimonials = read("mock/testimonials.json");

const SEED_PASSWORD = "password123";
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const emailForFounder = (name) =>
  name === "Sarah Chen"
    ? "founder2@example.com" // reuse the known demo founder cred
    : `${name
        .replace(/^Dr\.\s+/, "")
        .toLowerCase()
        .split(/\s+/)
        .slice(0, 2)
        .join(".")}@1fund.dev`;

// ── auth users (get-or-create by email) ──────────────────────────────────────
let userCache = null;
async function allUsers() {
  if (userCache) return userCache;
  const { data, error } = await db.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (error) throw error;
  userCache = data.users;
  return userCache;
}
async function getOrCreateUser(email, name, role) {
  const existing = (await allUsers()).find((u) => u.email === email);
  if (existing) return existing.id;
  const { data, error } = await db.auth.admin.createUser({
    email,
    password: SEED_PASSWORD,
    email_confirm: true,
    user_metadata: { name, role },
  });
  if (error) throw new Error(`createUser ${email}: ${error.message}`);
  userCache.push(data.user);
  return data.user.id;
}

const FULFILL = {
  Pending: "pending",
  "In Production": "in_production",
  Shipped: "shipped",
  Delivered: "delivered",
};

// Honest reward-based risks note for the rich demo campaigns («Риски и сложности»).
const RISKS_NOTE =
  "Like any product still in development, our timeline carries some risk. The most likely sources of delay are component supply and manufacturing lead times. We've added buffer to every delivery estimate, line up production partners in advance, and post a progress update at least once a month so backers always know where things stand.";

async function main() {
  // 1. Clear app tables (FK-safe order; profiles + auth users are reused).
  const clearOrder = [
    "admin_audit_log",
    "transactions",
    "refunds",
    "pledges",
    "payouts",
    "campaign_reservations",
    "reward_tiers",
    "campaign_updates",
    "campaign_milestones",
    "team_members",
    "notifications",
    "kyc_verifications",
    "testimonials",
    "campaigns",
  ];
  for (const t of clearOrder) {
    const { error } = await db
      .from(t)
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (error) console.warn(`clear ${t}: ${error.message}`);
  }

  // 2. Users — a founder per unique campaign founder + the demo accounts.
  const founderIdByName = {};
  for (const p of projects) {
    if (!founderIdByName[p.founder]) {
      founderIdByName[p.founder] = await getOrCreateUser(
        emailForFounder(p.founder),
        p.founder,
        "founder",
      );
    }
  }
  const alexId = await getOrCreateUser(
    "founder@example.com",
    "Alex Thompson",
    "founder",
  );
  const michaelId = await getOrCreateUser(
    "investor@example.com",
    "Michael Roberts",
    "supporter",
  );
  await getOrCreateUser("investor2@example.com", "Emily Johnson", "supporter");

  // Platform admin. handle_new_user whitelist-maps any metadata role to
  // founder/supporter, so the profile is born 'supporter' — the service-role
  // UPDATE below is the only sanctioned promotion path. Re-asserted on every
  // seed run for idempotency.
  const adminId = await getOrCreateUser(
    "admin@example.com",
    "Platform Admin",
    "supporter",
  );
  {
    const { error } = await db
      .from("profiles")
      .update({ role: "admin", name: "Platform Admin" })
      .eq("id", adminId);
    if (error) console.warn(`promote admin: ${error.message}`);
  }

  // 3. Campaigns + children (merge the two datasets).
  const fpById = Object.fromEntries(founderProjects.map((f) => [f.id, f]));
  const now = new Date();

  // Deadlines are SEED-RELATIVE, not the mock JSON's absolute dates — those
  // all expired by mid-2026, decaying every reseed into an all-ended demo
  // (the long-flagged CLAUDE.md gotcha). Offsets keep a stable mix: four
  // open campaigns with varied urgency, three closed ones whose
  // successful/ended split still derives from raised-vs-goal below.
  const DEADLINE_OFFSET_DAYS = {
    "EcoTech Solutions": -45,
    "HealthAI Diagnostics": 30,
    "FoodWaste Zero": 14,
    QuantumSecure: 60,
    "Samarkand Ceramics Studio": -30,
    "EduLearn VR": -14,
    GreenMobility: 45,
  };
  /**
   * Canonical Asia/Tashkent deadline (migration 0036): "open through <date>"
   * = start of the NEXT Tashkent day = <date>T19:00:00Z.
   */
  const seedDeadline = (name) => {
    const offset = DEADLINE_OFFSET_DAYS[name] ?? 30;
    const date = new Date(now.getTime() + offset * 86_400_000)
      .toISOString()
      .slice(0, 10);
    return `${date}T19:00:00Z`;
  };
  const campaignIdByMockId = {};
  const ownerIdByMockId = {}; // mock project id -> owner (founder) profile id
  const tierIdByKey = {}; // `${campaignId}::${tierName}` -> tier id
  let tierCount = 0,
    updateCount = 0;

  for (const p of projects) {
    const fp = fpById[p.id];
    const deadline = seedDeadline(p.name);
    const past = new Date(deadline) < now;
    const raised = p.fundsRaised ?? 0;
    const status = past
      ? raised >= p.fundingGoal
        ? "successful"
        : "ended"
      : "active";

    const { data: camp, error } = await db
      .from("campaigns")
      .insert({
        owner_id: founderIdByName[p.founder],
        slug: slugify(p.name),
        name: p.name,
        short_description: p.shortDescription,
        full_description: fp?.fullDescription ?? null,
        category: p.category ?? null,
        funding_type: "reward",
        funding_goal: p.fundingGoal,
        deadline,
        status,
        thumbnail_url: p.thumbnailURL || null,
        video_url: fp?.videoURL ?? null,
        image_urls: [],
        tags: fp?.tags ?? p.tags ?? [],
        mission: fp?.mission ?? null,
        vision: fp?.vision ?? null,
        problem: fp?.problem ?? null,
        solution: fp?.solution ?? null,
        risks: fp ? RISKS_NOTE : null,
      })
      .select("id")
      .single();
    if (error) throw new Error(`campaign ${p.name}: ${error.message}`);
    const campaignId = camp.id;
    campaignIdByMockId[p.id] = campaignId;
    ownerIdByMockId[p.id] = founderIdByName[p.founder];

    if (fp?.rewardTiers?.length) {
      // Flag one tier (the second, or the only one) as the recommended pick.
      const popularIndex = Math.min(1, fp.rewardTiers.length - 1);
      const rows = fp.rewardTiers.map((t, i) => ({
        campaign_id: campaignId,
        name: t.name,
        amount_uzs: t.amountUZS,
        description: t.description,
        estimated_delivery: t.estimatedDelivery,
        quantity_limit: t.quantityLimit ?? null,
        is_popular: i === popularIndex,
        slots_taken:
          t.quantityLimit != null
            ? Math.max(0, t.quantityLimit - (t.slotsLeft ?? t.quantityLimit))
            : 0,
        sort_order: i,
      }));
      const { data: tiers, error: te } = await db
        .from("reward_tiers")
        .insert(rows)
        .select("id,name");
      if (te) throw new Error(`tiers ${p.name}: ${te.message}`);
      tiers.forEach((tr) => (tierIdByKey[`${campaignId}::${tr.name}`] = tr.id));
      tierCount += tiers.length;
    }
    if (fp?.updates?.length) {
      await db.from("campaign_updates").insert(
        fp.updates.map((u) => ({
          campaign_id: campaignId,
          title: u.title,
          body: u.body,
          created_at: u.createdAt,
        })),
      );
      updateCount += fp.updates.length;
    }
    if (fp?.milestones?.length) {
      await db.from("campaign_milestones").insert(
        fp.milestones.map((m, i) => ({
          campaign_id: campaignId,
          title: m.title,
          description: m.description ?? null,
          completion: m.completion ?? 0,
          deadline: m.deadline,
          sort_order: i,
        })),
      );
    }
    if (fp?.team?.length) {
      await db.from("team_members").insert(
        fp.team.map((tm, i) => ({
          campaign_id: campaignId,
          name: tm.name,
          role: tm.role,
          description: tm.description ?? null,
          sort_order: i,
        })),
      );
    }
  }

  // 4. Pledges — Michael backs the pledges that map to seeded campaigns.
  let pledgeCount = 0;
  for (const pl of pledgesMock) {
    if (!pl.projectId || pl.refundStatus) continue; // skip unseeded/failed campaigns
    const campaignId = campaignIdByMockId[pl.projectId];
    if (!campaignId) continue;
    const { error } = await db.from("pledges").insert({
      backer_id: michaelId,
      campaign_id: campaignId,
      reward_tier_id: tierIdByKey[`${campaignId}::${pl.rewardTier}`] ?? null,
      amount: pl.pledgeAmount,
      status: "authorized",
      reward_fulfillment_status: FULFILL[pl.rewardStatus] ?? "pending",
      txn_ref: pl.txnId,
      pledged_at: pl.pledgeDate,
    });
    if (error) console.warn(`pledge ${pl.txnId}: ${error.message}`);
    else pledgeCount++;
  }

  // 5. Testimonials (curated landing content).
  await db.from("testimonials").insert(
    testimonials.map((t, i) => ({
      name: t.name,
      role: t.role,
      location: t.location ?? null,
      project_supported: t.projectSupported,
      feedback: t.feedback,
      avatar_url: t.avatarURL ?? null,
      pledge_amount: t.pledgeAmount ?? null,
      reward_tier: t.rewardTier ?? null,
      funds_raised: t.fundsRaised ?? null,
      sort_order: i,
    })),
  );

  // 6. Notifications — Michael's activity feed + a couple of founder alerts.
  // (Mock copy is reworded off the equity era: pledges/backers, not investments.)
  const eco = campaignIdByMockId["1"];
  const sarahId = ownerIdByMockId["1"];
  const notifRows = [
    {
      user_id: michaelId,
      type: "investment_confirmed",
      title: "Pledge Confirmed",
      message: "Your pledge to EcoTech Solutions has been confirmed.",
      project_id: eco,
      read: false,
      created_at: "2026-06-12T14:30:00Z",
    },
    {
      user_id: michaelId,
      type: "project_update",
      title: "Campaign Update",
      message: "HealthAI Diagnostics has reached 42% of its funding goal.",
      project_id: campaignIdByMockId["2"],
      read: false,
      created_at: "2026-06-11T16:45:00Z",
    },
    {
      user_id: michaelId,
      type: "project_update",
      title: "Campaign Update",
      message: "FoodWaste Zero has reached 88% of its funding goal.",
      project_id: campaignIdByMockId["3"],
      read: true,
      created_at: "2026-06-09T11:20:00Z",
    },
    {
      user_id: michaelId,
      type: "investment_confirmed",
      title: "Pledge Confirmed",
      message: "Your pledge to QuantumSecure has been confirmed.",
      project_id: campaignIdByMockId["4"],
      read: true,
      created_at: "2026-06-07T10:15:00Z",
    },
    {
      user_id: sarahId,
      type: "investment_confirmed",
      title: "New Backer",
      message: "Michael Roberts backed EcoTech Solutions.",
      project_id: eco,
      read: true,
      created_at: "2026-06-05T09:00:00Z",
    },
  ].filter((n) => n.user_id && n.project_id);
  let notifCount = 0;
  const { error: ne } = await db.from("notifications").insert(notifRows);
  if (ne) console.warn(`notifications: ${ne.message}`);
  else notifCount = notifRows.length;

  // 8. KYC — illustrate the states the UI renders: Michael (supporter) and
  // Sarah (founder of EcoTech) verified — so EcoTech shows the MyID creator
  // badge; Alex (a founder with no live campaign) pending; everyone else has no
  // row (getMyKyc -> not-started, can submit). Submitted via the service-role
  // client, which bypasses the read-only RLS (real users submit through the
  // submit_kyc RPC). The verified flag is mirrored onto profiles by the
  // sync_identity_verified trigger; reset profiles first so reseeds are idempotent.
  await db
    .from("profiles")
    .update({ identity_verified: false })
    .neq("id", "00000000-0000-0000-0000-000000000000");
  const kycRows = [
    {
      profile_id: michaelId,
      status: "verified",
      documents_submitted: true,
      identity_verified: true,
      address_verified: true,
      accredited: false,
      submitted_at: "2026-05-20T09:00:00Z",
      verified_at: "2026-05-22T12:00:00Z",
    },
    {
      profile_id: sarahId,
      status: "verified",
      documents_submitted: true,
      identity_verified: true,
      address_verified: true,
      accredited: false,
      submitted_at: "2026-05-18T09:00:00Z",
      verified_at: "2026-05-21T12:00:00Z",
    },
    {
      profile_id: alexId,
      status: "pending",
      documents_submitted: true,
      identity_verified: false,
      address_verified: false,
      accredited: false,
      submitted_at: "2026-06-10T09:00:00Z",
    },
  ].filter((r) => r.profile_id);
  let kycCount = 0;
  const { error: ke } = await db.from("kyc_verifications").insert(kycRows);
  if (ke) console.warn(`kyc: ${ke.message}`);
  else kycCount = kycRows.length;

  console.log(
    `Seed complete: ${projects.length} campaigns, ${tierCount} tiers, ${updateCount} updates, ${pledgeCount} pledges, ${testimonials.length} testimonials, ${notifCount} notifications, ${kycCount} kyc.`,
  );
}

main().catch((e) => {
  console.error("SEED FAILED:", e.message || e);
  process.exit(1);
});
