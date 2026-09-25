import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { identityPool } from "../../lib/auth/options.ts";
export async function runPaymentChecks() {
  const pool = identityPool();
  async function user(role) {
    const id = randomUUID();
    await pool.query(
      `insert into identity.identity_user(id,name,email,"emailVerified","createdAt","updatedAt","signupRole","twoFactorEnabled") values($1,'Payment test',$2,true,now(),now(),$3,false)`,
      [id, `${id}@example.test`, role === "founder" ? "founder" : "supporter"],
    );
    await pool.query(
      "update public.profiles set role=$2,identity_verified=false where id=$1",
      [id, role],
    );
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
      const r = await db.query(sql, args);
      await db.query("commit");
      return r;
    } catch (e) {
      await db.query("rollback");
      throw e;
    } finally {
      db.release();
    }
  }
  const founder = await user("founder"),
    supporter = await user("supporter"),
    other = await user("supporter"),
    admin = await user("admin");
  const campaign = randomUUID(),
    tier = randomUUID(),
    session = randomUUID();
  await pool.query(
    `insert into identity.identity_session(id,token,"userId","expiresAt","createdAt","updatedAt","mfaVerified") values($1,$2,$3,now()+interval '1 hour',now(),now(),true)`,
    [session, randomUUID(), admin],
  );
  await pool.query(
    `insert into public.campaigns(id,owner_id,slug,name,short_description,category,funding_goal,deadline,status) values($1,$2,$3,'Payment test','Test','technology',1000000,now()+interval '1 day','active')`,
    [campaign, founder, `payment-${campaign}`],
  );
  await pool.query(
    `insert into public.reward_tiers(id,campaign_id,name,amount_uzs,description,estimated_delivery,quantity_limit) values($1,$2,'Reward',1000,'Test reward',current_date+30,1)`,
    [tier, campaign],
  );
  await pool.query(
    `insert into public.campaign_telegram_channels(campaign_id,invite_link) values($1,'https://t.me/+PaymentTestInvite123')`,
    [campaign],
  );
  await actor(
    supporter,
    "select * from public.create_reservation($1,1000,$2)",
    [campaign, tier],
  );
  await pool.query(
    "update public.reward_tiers set telegram_link='https://t.me/+LegacyInvite123' where id=$1",
    [tier],
  );
  const history = await actor(
    supporter,
    "select reward_tier_telegram_link from public.supporter_reservation_display where campaign_id=$1",
    [campaign],
  );
  assert.equal(history.rows[0].reward_tier_telegram_link, null);
  const group = () =>
    actor(
      supporter,
      "select * from public.campaign_telegram_channels where campaign_id=$1",
      [campaign],
    );
  assert.equal((await group()).rowCount, 0);
  for (const id of [null, founder, admin])
    await assert.rejects(
      actor(id, "select * from public.create_xazna_invoice($1,100000,$2)", [
        campaign,
        tier,
      ]),
    );
  await pool.query(
    "update public.profiles set status='suspended' where id=$1",
    [other],
  );
  await assert.rejects(
    actor(other, "select * from public.create_xazna_invoice($1,100000)", [
      campaign,
    ]),
  );
  await pool.query("update public.profiles set status='active' where id=$1", [
    other,
  ]);
  for (const amount of [0, 101, 100000000100, 99900])
    await assert.rejects(
      actor(supporter, "select * from public.create_xazna_invoice($1,$2,$3)", [
        campaign,
        amount,
        tier,
      ]),
    );
  const invoice = (
    await actor(
      supporter,
      "select * from public.create_xazna_invoice($1,100000,$2)",
      [campaign, tier],
    )
  ).rows[0];
  assert.equal(
    (
      await actor(
        supporter,
        "select * from public.create_xazna_invoice($1,100000,$2)",
        [campaign, tier],
      )
    ).rows[0].invoice,
    invoice.invoice,
  );
  await assert.rejects(
    actor(other, "select * from public.create_xazna_invoice($1,100000,$2)", [
      campaign,
      tier,
    ]),
  );
  assert.equal((await group()).rowCount, 0);
  assert.equal(
    (
      await actor(
        other,
        "select * from public.xazna_invoices where invoice=$1",
        [invoice.invoice],
      )
    ).rowCount,
    0,
  );
  await assert.rejects(
    actor(
      supporter,
      "update public.xazna_invoices set status='paid' where invoice=$1",
      [invoice.invoice],
    ),
  );
  await assert.rejects(
    actor(supporter, "select * from public.xazna_apply_payment($1,100000,$2)", [
      invoice.invoice,
      randomUUID(),
    ]),
  );
  const bankRef = randomUUID();
  const pay = async (amount = 100000, ref = bankRef) =>
    (
      await pool.query("select * from public.xazna_apply_payment($1,$2,$3)", [
        invoice.invoice,
        amount,
        ref,
      ])
    ).rows[0];
  assert.equal((await pay(200000)).outcome, "mismatch");
  assert.equal((await group()).rowCount, 0);
  assert.equal((await pay()).outcome, "paid");
  assert.equal((await pay()).outcome, "duplicate");
  assert.equal((await pay(100000, randomUUID())).outcome, "conflict");
  assert.equal((await group()).rowCount, 1);
  assert.equal(
    (
      await actor(
        other,
        "select * from public.campaign_telegram_channels where campaign_id=$1",
        [campaign],
      )
    ).rowCount,
    0,
  );
  const count = await pool.query(
    "select count(*)::int as n from public.notifications where user_id=$1 and type='investment_confirmed'",
    [supporter],
  );
  assert.equal(count.rows[0].n, 1);
  const stats = (
    await actor(
      null,
      "select * from public.campaign_stats where campaign_id=$1",
      [campaign],
    )
  ).rows[0];
  assert.equal(Number(stats.funds_raised), 1000);
  assert.equal(Number(stats.backers_count), 1);
  await assert.rejects(
    pool.query("update public.reward_tiers set name='Changed' where id=$1", [
      tier,
    ]),
  );
  await pool.query(
    "update public.profiles set status='suspended' where id=$1",
    [supporter],
  );
  assert.equal((await group()).rowCount, 0);
  await pool.query("update public.profiles set status='active' where id=$1", [
    supporter,
  ]);
  const pledge = (
    await pool.query(
      "select pledge_id from public.xazna_invoices where invoice=$1",
      [invoice.invoice],
    )
  ).rows[0].pledge_id;
  await assert.rejects(
    actor(supporter, "select * from public.admin_initiate_refund($1,'test')", [
      pledge,
    ]),
  );
  const refund = (
    await actor(
      admin,
      "select * from public.admin_initiate_refund($1,'Manual bank refund requested')",
      [pledge],
      session,
    )
  ).rows[0];
  assert.equal(refund.status, "initiated");
  assert.equal(refund.expected_at, null);
  assert.equal(refund.completed_at, null);
  assert.equal(
    (
      await pool.query("select status from public.pledges where id=$1", [
        pledge,
      ])
    ).rows[0].status,
    "captured",
  );
  assert.equal((await group()).rowCount, 1);
  await pool.query(
    "update public.campaigns set status='cancelled' where id=$1",
    [campaign],
  );
  assert.equal((await group()).rowCount, 0);
  assert.equal(
    (
      await actor(
        null,
        "select * from public.campaign_stats where campaign_id=$1",
        [campaign],
      )
    ).rowCount,
    0,
  );
  await assert.rejects(
    actor(other, "select * from public.create_xazna_invoice($1,100000)", [
      campaign,
    ]),
  );
  console.log(
    "PASS payment boundaries: invoice eligibility, real settlement, duplicate handling, private Telegram, totals, reward holds and manual refunds",
  );
}
