import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { identityPool } from "../../lib/auth/options.ts";
import { reportRetention } from "../../scripts/kyc-retention-report.mjs";

export async function runKycChecks() {
  const pool = identityPool();
  async function user(role, confirmed = true) {
    const id = randomUUID();
    await pool.query(
      `insert into identity.identity_user(id,name,email,"emailVerified","createdAt","updatedAt","signupRole","twoFactorEnabled")
      values($1,'KYC test',$2,$3,now(),now(),$4,false)`,
      [
        id,
        `${id}@example.test`,
        confirmed,
        role === "founder" ? role : "supporter",
      ],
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
    } catch (e) {
      await db.query("rollback");
      throw e;
    } finally {
      db.release();
    }
  }
  const founder = await user("founder"),
    other = await user("founder"),
    unconfirmed = await user("founder", false),
    supporter = await user("supporter"),
    admin = await user("admin");
  const session = randomUUID();
  await pool.query(
    `insert into identity.identity_session(id,token,"userId","expiresAt","createdAt","updatedAt","mfaVerified")
    values($1,$2,$3,now()+interval '1 hour',now(),now(),true)`,
    [session, randomUUID(), admin],
  );
  const reviewAs = (
    who,
    id,
    decision = "verified",
    checks = {},
    reason = null,
    sid,
  ) =>
    actor(
      who,
      "select * from public.review_founder_kyc($1,$2,$3::jsonb,$4)",
      [id, decision, JSON.stringify(checks), reason],
      sid,
    );
  const review = (id, decision, checks, reason) =>
    reviewAs(admin, id, decision, checks, reason, session);
  const completeChecks = {
    method: "video_call",
    document_valid: true,
    name_matches: true,
    person_matches: true,
    company_authority_verified: true,
  };
  const payload = (ids, extra = {}) => ({
    legal_name: "Founder Legal Name",
    company_name: null,
    company_number: null,
    document_ids: ids,
    consent: true,
    consent_version: "manual-kyc-v1",
    ...extra,
  });
  const submit = (who, ids, extra) =>
    actor(who, "select * from public.submit_founder_kyc($1::jsonb)", [
      JSON.stringify(payload(ids, extra)),
    ]);
  async function evidence(owner, type = "passport", attest = true) {
    const path = `${owner}/${randomUUID()}`;
    await actor(
      owner,
      "insert into storage.objects(bucket_id,name,owner) values('kyc-documents',$1,$2)",
      [path, owner],
    );
    if (attest)
      await pool.query(
        `insert into storage.verified_kyc_objects(name,owner,document_type,mime_type,size_bytes,original_name)
      values($1,$2,$3,'image/png',128,'test.png')`,
        [path, owner, type],
      );
    const rows = await actor(
      owner,
      `insert into public.kyc_documents(profile_id,storage_path,document_type,mime_type,size_bytes,original_name)
      values($1,$2,$3,'image/png',128,'test.png') returning *`,
      [owner, path, type],
    );
    return rows.rows[0];
  }
  const id = await evidence(founder),
    stray = await evidence(founder),
    company = await evidence(founder, "other"),
    alien = await evidence(other);
  await assert.rejects(
    evidence(founder, "passport", false),
    /row-level security/,
  );
  await assert.rejects(evidence(supporter), /row-level security/);
  await assert.rejects(evidence(other, "selfie"), /row-level security/);
  await assert.rejects(submit(null, [id.id]), /permission denied/);
  await assert.rejects(submit(supporter, [id.id]), /kyc_founder_required/);
  await assert.rejects(submit(unconfirmed, [id.id]), /kyc_email_required/);
  await assert.rejects(
    submit(founder, [id.id], { consent: false }),
    /kyc_consent_required/,
  );
  await assert.rejects(
    submit(founder, [id.id], { consent_version: "old" }),
    /kyc_consent_required/,
  );
  await assert.rejects(submit(founder, [], {}), /kyc_documents_required/);
  await assert.rejects(
    submit(founder, [id.id, id.id]),
    /kyc_documents_required/,
  );
  await assert.rejects(submit(founder, [alien.id]), /kyc_document_missing/);
  await assert.rejects(submit(founder, [randomUUID()]), /kyc_document_missing/);
  await assert.rejects(submit(founder, [company.id]), /kyc_identity_required/);
  await assert.rejects(
    submit(founder, [id.id], {
      company_name: "Company",
      company_number: "123456",
    }),
    /kyc_company_document_required/,
  );
  await assert.rejects(
    submit(founder, [id.id], { company_name: "Company" }),
    /kyc_invalid_details/,
  );
  await pool.query(
    "update public.profiles set status='suspended' where id=$1",
    [founder],
  );
  await assert.rejects(submit(founder, [id.id]), /kyc_founder_required/);
  await pool.query("update public.profiles set status='active' where id=$1", [
    founder,
  ]);
  await assert.rejects(
    actor(founder, "select public.submit_kyc()"),
    /kyc_use_founder_form/,
  );
  await assert.rejects(
    actor(
      admin,
      "select public.admin_review_kyc($1,'verified')",
      [founder],
      session,
    ),
    /kyc_use_submission_review/,
  );
  console.log(
    "PASS KYC submission validates role, email, consent, details, private attestation and required evidence",
  );

  const first = (await submit(founder, [id.id])).rows[0].provider_ref;
  await assert.rejects(submit(founder, [id.id]), /kyc_request_locked/);
  await assert.rejects(evidence(founder), /kyc_request_locked/);
  await assert.rejects(
    actor(
      founder,
      "update public.kyc_submissions set document_ids=$1 where id=$2",
      [[stray.id], first],
    ),
    /permission denied/,
  );
  for (const who of [other, supporter])
    assert.equal(
      (
        await actor(who, "select * from public.kyc_submissions where id=$1", [
          first,
        ])
      ).rowCount,
      0,
    );
  await assert.rejects(
    actor(null, "select * from public.kyc_submissions"),
    /permission denied/,
  );
  assert.equal(
    (
      await actor(founder, "select * from public.kyc_submissions where id=$1", [
        first,
      ])
    ).rowCount,
    1,
  );
  assert.equal(
    (
      await actor(admin, "select * from public.kyc_submissions where id=$1", [
        first,
      ])
    ).rowCount,
    0,
  );
  assert.equal(
    (
      await actor(
        admin,
        "select * from public.kyc_submissions where id=$1",
        [first],
        session,
      )
    ).rowCount,
    1,
  );
  await assert.rejects(
    reviewAs(founder, first, "verified", completeChecks),
    /kyc_reviewer_required/,
  );
  await assert.rejects(
    reviewAs(admin, first, "verified", completeChecks),
    /kyc_reviewer_required/,
  );
  await assert.rejects(
    reviewAs(admin, first, "verified", completeChecks, null, randomUUID()),
    /kyc_reviewer_required/,
  );
  await pool.query(
    "update identity.identity_session set \"expiresAt\"=now()-interval '1 second' where id=$1",
    [session],
  );
  await assert.rejects(
    review(first, "verified", completeChecks),
    /kyc_reviewer_required/,
  );
  await pool.query(
    "update identity.identity_session set \"expiresAt\"=now()+interval '1 hour' where id=$1",
    [session],
  );
  await pool.query(
    "update public.profiles set status='suspended' where id=$1",
    [admin],
  );
  await assert.rejects(
    review(first, "verified", completeChecks),
    /kyc_reviewer_required/,
  );
  await pool.query("update public.profiles set status='active' where id=$1", [
    admin,
  ]);
  await assert.rejects(review(first, "verified", {}), /kyc_checklist_required/);
  await assert.rejects(
    review(first, "verified", { ...completeChecks, person_matches: "true" }),
    /kyc_checklist_required/,
  );
  await assert.rejects(
    review(first, "verified", { ...completeChecks, method: "" }),
    /kyc_checklist_required/,
  );
  await assert.rejects(
    review(first, "rejected", {}, " "),
    /kyc_reason_required/,
  );
  await pool.query(
    "update public.profiles set status='suspended' where id=$1",
    [founder],
  );
  await assert.rejects(
    review(first, "verified", completeChecks),
    /kyc_account_inactive/,
  );
  await pool.query("update public.profiles set status='active' where id=$1", [
    founder,
  ]);
  await review(first, "rejected", {}, "Please upload a readable copy.");
  const stamp = (
    await pool.query(
      "select id,status,reviewed_by from public.kyc_documents where id=any($1::uuid[]) order by id",
      [[id.id, stray.id]],
    )
  ).rows;
  assert.equal(stamp.find((d) => d.id === id.id).status, "rejected");
  assert.equal(stamp.find((d) => d.id === stray.id).status, "pending");
  assert.equal(stamp.find((d) => d.id === stray.id).reviewed_by, null);
  await assert.rejects(
    review(first, "verified", completeChecks),
    /kyc_stale_review/,
  );
  await assert.rejects(submit(founder, [id.id]), /kyc_document_missing/);
  console.log(
    "PASS KYC evidence is fixed, private, MFA protected and rejection stamps only the selected documents",
  );

  const second = (
    await submit(founder, [stray.id, company.id], {
      company_name: "Founder Company",
      company_number: "123456",
    })
  ).rows[0].provider_ref;
  await assert.rejects(
    review(first, "verified", completeChecks),
    /kyc_stale_review/,
  );
  await assert.rejects(
    review(second, "verified", {
      ...completeChecks,
      company_authority_verified: false,
    }),
    /kyc_checklist_required/,
  );
  await pool.query("delete from storage.verified_kyc_objects where name=$1", [
    stray.storage_path,
  ]);
  await assert.rejects(
    review(second, "verified", completeChecks),
    /kyc_document_missing/,
  );
  await pool.query(
    `insert into storage.verified_kyc_objects(name,owner,document_type,mime_type,size_bytes,original_name)
    values($1,$2,'passport','image/png',128,'test.png')`,
    [stray.storage_path, founder],
  );
  const approved = (await review(second, "verified", completeChecks)).rows[0];
  assert.equal(approved.identity_verified, true);
  assert.equal(approved.address_verified, false);
  assert.equal(approved.accredited, false);
  assert.equal(
    (
      await pool.query(
        "select identity_verified from public.profiles where id=$1",
        [founder],
      )
    ).rows[0].identity_verified,
    true,
  );
  const saved = (
    await pool.query("select * from public.kyc_submissions where id=$1", [
      second,
    ])
  ).rows[0];
  assert.equal(saved.reviewed_by, admin);
  assert.equal(saved.review_method, "video_call");
  assert.equal(saved.checklist.company_authority_verified, true);
  assert.equal(saved.consent_version, "manual-kyc-v1");
  await assert.rejects(
    review(second, "verified", completeChecks),
    /kyc_stale_review/,
  );
  assert.equal(
    (
      await pool.query(
        "select * from public.notifications where user_id=$1 and type='kyc_update'",
        [founder],
      )
    ).rowCount,
    2,
  );
  const events = (
    await pool.query(
      "select * from public.verification_provider_events where profile_id=$1",
      [founder],
    )
  ).rows;
  assert.equal(events.length, 4);
  assert.ok(!JSON.stringify(events).includes("Founder Legal Name"));
  assert.ok(!JSON.stringify(events).includes("Please upload"));
  assert.equal(
    (
      await pool.query(
        "select * from public.admin_audit_log where action='review_kyc' and target_id=$1",
        [approved.id],
      )
    ).rowCount,
    2,
  );
  await assert.rejects(evidence(founder), /kyc_request_locked/);
  console.log(
    "PASS KYC resubmission rejects stale decisions and approval records explicit checks without claiming address verification",
  );

  const campaign = randomUUID();
  await pool.query(
    `insert into public.campaigns(id,owner_id,slug,name,short_description,category,funding_goal,deadline,status)
    values($1,$2,$3,'KYC campaign','Test','technology',1000000,now()+interval '1 day','submitted')`,
    [campaign, founder, `kyc-${campaign}`],
  );
  await actor(
    admin,
    "select public.admin_set_campaign_status($1,'active',null,'https://t.me/+KycTestInvite1234')",
    [campaign],
    session,
  );
  await assert.rejects(
    actor(
      admin,
      "select public.revoke_founder_kyc($1,$2,'New review needed')",
      [founder, first],
      session,
    ),
    /kyc_stale_review/,
  );
  await assert.rejects(
    actor(
      admin,
      "select public.revoke_founder_kyc($1,$2,' ')",
      [founder, second],
      session,
    ),
    /kyc_reason_required/,
  );
  await actor(
    admin,
    "select public.revoke_founder_kyc($1,$2,'New review needed')",
    [founder, second],
    session,
  );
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
        "select status from public.kyc_submissions where id=$1",
        [second],
      )
    ).rows[0].status,
    "verified",
  );
  assert.equal(
    (
      await pool.query("select status from public.campaigns where id=$1", [
        campaign,
      ])
    ).rows[0].status,
    "active",
  );
  await pool.query(
    "update public.campaigns set status='submitted' where id=$1",
    [campaign],
  );
  await assert.rejects(
    actor(
      admin,
      "select public.admin_set_campaign_status($1,'active',null,'https://t.me/+KycTestInvite1234')",
      [campaign],
      session,
    ),
    /creator verification is required/,
  );
  await assert.rejects(
    actor(
      admin,
      "select public.revoke_founder_kyc($1,$2,'New review needed')",
      [founder, second],
      session,
    ),
    /kyc_stale_review/,
  );
  const fresh = await evidence(founder);
  await submit(founder, [fresh.id]);
  const revocations = await actor(
    founder,
    "select details from public.verification_provider_events where profile_id=$1 and details->>'decision'='revoked'",
    [founder],
  );
  assert.equal(revocations.rows[0].details.reason, "New review needed");
  assert.equal(
    (
      await actor(
        other,
        "select * from public.verification_provider_events where profile_id=$1",
        [founder],
      )
    ).rowCount,
    0,
  );
  assert.equal(
    (
      await actor(
        admin,
        "select * from public.verification_provider_events where profile_id=$1",
        [founder],
      )
    ).rowCount,
    0,
  );
  assert.equal(
    (
      await actor(
        admin,
        "select * from public.verification_provider_events where profile_id=$1 and details->>'decision'='revoked'",
        [founder],
        session,
      )
    ).rowCount,
    1,
  );
  console.log(
    "PASS KYC revocation preserves review history, removes the badge and blocks new campaign approval",
  );
  delete process.env.KYC_RETENTION_DAYS;
  delete process.env.KYC_DRAFT_RETENTION_DAYS;
  await assert.rejects(reportRetention(), /explicitly/);
  const beforeReport = (
    await pool.query("select count(*) from public.kyc_documents")
  ).rows[0].count;
  process.env.KYC_RETENTION_DAYS = "30"; // Test input only, not a policy default.
  process.env.KYC_DRAFT_RETENTION_DAYS = "7";
  await reportRetention();
  assert.equal(
    (await pool.query("select count(*) from public.kyc_documents")).rows[0]
      .count,
    beforeReport,
  );
  delete process.env.KYC_RETENTION_DAYS;
  delete process.env.KYC_DRAFT_RETENTION_DAYS;
  console.log(
    "PASS KYC retention planning requires explicit periods and never deletes documents",
  );
}
