import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { identityPool } from "../../lib/auth/options.ts";

export async function runPausedVerificationChecks() {
  const pool = identityPool();
  assert.equal(
    (
      await pool.query(
        "select public.identity_verification_enabled() as enabled",
      )
    ).rows[0].enabled,
    false,
  );
  async function user(role) {
    const id = randomUUID();
    await pool.query(
      `insert into identity.identity_user(id,name,email,"emailVerified","createdAt","updatedAt","signupRole","twoFactorEnabled")
      values($1,'Paused verification test',$2,true,now(),now(),$3,false)`,
      [id, `${id}@example.test`, role === "founder" ? role : "supporter"],
    );
    await pool.query("update public.profiles set role=$2 where id=$1", [
      id,
      role,
    ]);
    return id;
  }
  async function actor(id, sql, args = [], session) {
    const db = await pool.connect();
    try {
      await db.query("begin");
      await db.query(
        id ? "set local role authenticated" : "set local role anon",
      );
      await db.query("select set_config('request.jwt.claims',$1,true)", [
        JSON.stringify({
          sub: id,
          role: id ? "authenticated" : "anon",
          aal: session ? "aal2" : "aal1",
          session_id: session,
        }),
      ]);
      const result = await db.query(sql, args);
      await db.query("commit");
      return result;
    } catch (error) {
      await db.query("rollback");
      throw error;
    } finally {
      db.release();
    }
  }
  const founder = await user("founder"),
    supporter = await user("supporter"),
    admin = await user("admin");
  const session = randomUUID(),
    campaign = randomUUID();
  await pool.query(
    `insert into identity.identity_session(id,token,"userId","expiresAt","createdAt","updatedAt","mfaVerified")
    values($1,$2,$3,now()+interval '1 hour',now(),now(),true)`,
    [session, randomUUID(), admin],
  );
  await pool.query(
    `insert into public.campaigns(id,owner_id,slug,name,short_description,category,funding_goal,deadline,status)
    values($1,$2,$3,'Unverified founder','Test','technology',1000000,now()+interval '1 day','submitted')`,
    [campaign, founder, `paused-${campaign}`],
  );
  const moderate = (
    status,
    reason = null,
    link = null,
    who = admin,
    sid = session,
  ) =>
    actor(
      who,
      "select * from public.admin_set_campaign_status($1,$2,$3,$4)",
      [campaign, status, reason, link],
      sid,
    );
  for (const who of [null, founder, supporter]) {
    await assert.rejects(
      moderate("active", null, "https://t.me/+PausedTest", who),
      /forbidden|permission denied/,
    );
  }
  await assert.rejects(
    moderate("active", null, "https://t.me/+PausedTest", admin, null),
    /forbidden/,
  );
  await assert.rejects(moderate("active"), /Telegram invite link is required/);
  await assert.rejects(
    moderate("active", null, "https://evil.example/group"),
    /valid https/,
  );
  await pool.query(
    "update public.profiles set status='suspended' where id=$1",
    [founder],
  );
  await assert.rejects(
    moderate("active", null, "https://t.me/+PausedTest"),
    /active founder/,
  );
  await pool.query(
    "update public.profiles set status='active',role='supporter' where id=$1",
    [founder],
  );
  await assert.rejects(
    moderate("active", null, "https://t.me/+PausedTest"),
    /active founder/,
  );
  await pool.query("update public.profiles set role='founder' where id=$1", [
    founder,
  ]);
  assert.equal(
    (await moderate("active", null, "https://t.me/+PausedTest")).rows[0].status,
    "active",
  );
  await assert.rejects(moderate("active"), /illegal transition/);
  await assert.rejects(moderate("cancelled"), /reason is required/);
  await moderate("cancelled", "Campaign correction");
  assert.equal((await moderate("active")).rows[0].status, "active");
  const checkout = () =>
    actor(supporter, "select * from public.create_xazna_invoice($1,100000)", [
      campaign,
    ]);
  assert.ok((await checkout()).rows[0].invoice);
  await pool.query(
    "update public.profiles set status='suspended' where id=$1",
    [founder],
  );
  await assert.rejects(checkout(), /founder is not eligible/);
  await pool.query("update public.profiles set status='active' where id=$1", [
    founder,
  ]);
  await pool.query(
    "update public.campaigns set deadline=now()-interval '1 second' where id=$1",
    [campaign],
  );
  await assert.rejects(checkout(), /not open for payments/);
  assert.equal(
    (
      await pool.query(
        "select identity_verified from public.profiles where id=$1",
        [founder],
      )
    ).rows[0].identity_verified,
    false,
  );
  assert.equal(
    (
      await pool.query(
        "select count(*)::int as n from public.admin_audit_log where target_id=$1 and action='set_campaign_status'",
        [campaign],
      )
    ).rows[0].n,
    3,
  );

  // Even callers with valid roles and MFA cannot collect or decide KYC while paused.
  await assert.rejects(
    actor(founder, "select public.submit_founder_kyc('{}'::jsonb)"),
    /kyc_paused/,
  );
  await assert.rejects(
    actor(
      admin,
      "select public.review_founder_kyc($1,'verified')",
      [randomUUID()],
      session,
    ),
    /kyc_paused/,
  );
  await assert.rejects(
    actor(
      admin,
      "select public.revoke_founder_kyc($1,'ref','Reason')",
      [founder],
      session,
    ),
    /kyc_paused/,
  );
  await assert.rejects(
    actor(
      founder,
      "create or replace function public.identity_verification_enabled() returns boolean language sql as 'select true'",
    ),
    /permission denied|must be owner/,
  );
  const path = `${founder}/${randomUUID()}`;
  await assert.rejects(
    actor(
      founder,
      "insert into storage.objects(bucket_id,name,owner) values('kyc-documents',$1,$2)",
      [path, founder],
    ),
    /row-level security/,
  );
  // Valid trusted attestation still cannot bypass the restrictive intake policy.
  await pool.query(
    "insert into storage.objects(bucket_id,name,owner) values('kyc-documents',$1,$2)",
    [path, founder],
  );
  await pool.query(
    `insert into storage.verified_kyc_objects(name,owner,document_type,mime_type,size_bytes,original_name)
    values($1,$2,'passport','image/png',128,'test.png')`,
    [path, founder],
  );
  await assert.rejects(
    actor(
      founder,
      `insert into public.kyc_documents(profile_id,storage_path,document_type,mime_type,size_bytes,original_name)
    values($1,$2,'passport','image/png',128,'test.png')`,
      [founder, path],
    ),
    /row-level security/,
  );
  // Other media is unaffected by the KYC-specific storage restriction.
  await actor(
    founder,
    "insert into storage.objects(bucket_id,name,owner) values('avatars',$1,$2)",
    [`${founder}/${randomUUID()}.png`, founder],
  );
  console.log(
    "PASS verification pause: unverified approval/reinstatement/checkout, closed intake, preserved MFA/roles/lifecycle/media",
  );
}
