/**
 * Live end-to-end check of the Xazna payment slice against the linked Supabase
 * project: invoice creation under the supporter's own RLS, then every branch of
 * the xazna_apply_payment idempotency contract.
 *
 * This exercises the DATABASE guarantees (the part that must never
 * double-charge). It does not call the bank — no Xazna credentials exist yet.
 *
 * Run: node --env-file=.env.local scripts/verify-xazna.mjs
 * Uses the seeded demo accounts; dev/demo project only.
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) {
  console.error("Missing Supabase env (URL / ANON KEY / SERVICE ROLE KEY)");
  process.exit(1);
}

let failures = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
};

const admin = createClient(url, serviceKey, {
  auth: { persistSession: false },
});
const supporter = createClient(url, anonKey, {
  auth: { persistSession: false },
});

// ── Sign in as a seeded supporter ───────────────────────────────────────────
const { data: auth, error: authErr } = await supporter.auth.signInWithPassword({
  email: "investor@example.com",
  password: "password123",
});
check("sign in as seeded supporter", !authErr, authErr?.message);
if (authErr) process.exit(1);
const supporterId = auth.user.id;

// ── Find an active campaign the supporter does not own ──────────────────────
const { data: campaign } = await admin
  .from("campaigns")
  .select("id, slug, owner_id")
  .eq("status", "active")
  .neq("owner_id", supporterId)
  .limit(1)
  .maybeSingle();

if (!campaign) {
  console.log("SKIP no active campaign available in the seeded dataset");
  process.exit(0);
}

const created = [];
const AMOUNT_MINOR = 250_000; // 2 500.00 UZS

// ── 1. Invoice creation under the caller's own RLS ──────────────────────────
const { data: invRows, error: invErr } = await supporter.rpc(
  "create_xazna_invoice",
  {
    p_campaign_id: campaign.id,
    p_amount_minor: AMOUNT_MINOR,
    p_ttl_minutes: 60,
  },
);
check(
  "create_xazna_invoice succeeds for an eligible supporter",
  !invErr,
  invErr?.message,
);
if (invErr) process.exit(1);

const invoice = (Array.isArray(invRows) ? invRows[0] : invRows).invoice;
created.push(invoice);
check(
  "invoice reference is unpredictable and non-sequential",
  /^INV[0-9a-f]{32}$/.test(invoice),
  invoice,
);

// ── 2. Fractional sums are refused (checkout URL is integer-only) ───────────
const { error: fracErr } = await supporter.rpc("create_xazna_invoice", {
  p_campaign_id: campaign.id,
  p_amount_minor: 100_050,
  p_ttl_minutes: 60,
});
check(
  "non-whole-sum amount rejected",
  Boolean(fracErr),
  fracErr?.message?.slice(0, 60),
);

// ── 3. Clients cannot write invoices directly (RLS: read-only) ──────────────
const { error: writeErr } = await supporter.from("xazna_invoices").insert({
  invoice: "INVdeadbeefdeadbeefdeadbeefdeadbe",
  campaign_id: campaign.id,
  supporter_id: supporterId,
  amount_minor: 1000,
  expires_at: new Date(Date.now() + 3600_000).toISOString(),
});
check(
  "direct client insert into xazna_invoices is rejected",
  Boolean(writeErr),
);

// ── 4. First pay settles and creates the canonical records ──────────────────
const txnId = crypto.randomUUID();
const { data: pay1 } = await admin.rpc("xazna_apply_payment", {
  p_invoice: invoice,
  p_amount_minor: AMOUNT_MINOR,
  p_xazna_transaction_id: txnId,
});
const r1 = Array.isArray(pay1) ? pay1[0] : pay1;
check("first pay settles the invoice", r1?.outcome === "paid", r1?.outcome);

const { data: pledgeRow } = await admin
  .from("pledges")
  .select(
    "id, amount, status, txn_ref, transactions(gateway, gateway_ref, status)",
  )
  .eq("id", r1?.pledge_id)
  .maybeSingle();
check(
  "pledge created with the exact amount in UZS",
  Number(pledgeRow?.amount) === AMOUNT_MINOR / 100,
  String(pledgeRow?.amount),
);
check(
  "pledge is captured",
  pledgeRow?.status === "captured",
  pledgeRow?.status,
);
check(
  "transaction recorded against the xazna gateway",
  pledgeRow?.transactions?.gateway === "xazna" &&
    pledgeRow?.transactions?.gateway_ref === txnId,
  JSON.stringify(pledgeRow?.transactions),
);

// ── 5. Duplicate pay is idempotent (the retry contract) ─────────────────────
const { data: pay2 } = await admin.rpc("xazna_apply_payment", {
  p_invoice: invoice,
  p_amount_minor: AMOUNT_MINOR,
  p_xazna_transaction_id: txnId,
});
const r2 = Array.isArray(pay2) ? pay2[0] : pay2;
check(
  "replayed pay reports duplicate",
  r2?.outcome === "duplicate",
  r2?.outcome,
);
check("replayed pay returns the SAME pledge", r2?.pledge_id === r1?.pledge_id);

const { count: pledgeCount } = await admin
  .from("pledges")
  .select("id", { count: "exact", head: true })
  .eq("txn_ref", r1?.txn_ref);
check(
  "no second pledge was created",
  pledgeCount === 1,
  `count=${pledgeCount}`,
);

// ── 6. A different transaction id may not re-pay a settled invoice ──────────
const { data: pay3 } = await admin.rpc("xazna_apply_payment", {
  p_invoice: invoice,
  p_amount_minor: AMOUNT_MINOR,
  p_xazna_transaction_id: crypto.randomUUID(),
});
const r3 = Array.isArray(pay3) ? pay3[0] : pay3;
check(
  "conflicting transaction id rejected",
  r3?.outcome === "conflict",
  r3?.outcome,
);

// ── 7. Amount mismatch rejected on a fresh invoice ──────────────────────────
const { data: inv2Rows } = await supporter.rpc("create_xazna_invoice", {
  p_campaign_id: campaign.id,
  p_amount_minor: AMOUNT_MINOR,
  p_ttl_minutes: 60,
});
const invoice2 = (Array.isArray(inv2Rows) ? inv2Rows[0] : inv2Rows).invoice;
created.push(invoice2);

const { data: pay4 } = await admin.rpc("xazna_apply_payment", {
  p_invoice: invoice2,
  p_amount_minor: AMOUNT_MINOR - 100,
  p_xazna_transaction_id: crypto.randomUUID(),
});
const r4 = Array.isArray(pay4) ? pay4[0] : pay4;
check("amount mismatch rejected", r4?.outcome === "mismatch", r4?.outcome);

// ── 8. Unknown invoice ──────────────────────────────────────────────────────
const { data: pay5 } = await admin.rpc("xazna_apply_payment", {
  p_invoice: "INV00000000000000000000000000dead",
  p_amount_minor: AMOUNT_MINOR,
  p_xazna_transaction_id: crypto.randomUUID(),
});
const r5 = Array.isArray(pay5) ? pay5[0] : pay5;
check(
  "unknown invoice reported as not_found",
  r5?.outcome === "not_found",
  r5?.outcome,
);

// ── 9. Creating a new invoice supersedes the previous unpaid one ────────────
const { data: supersededRow } = await admin
  .from("xazna_invoices")
  .select("status")
  .eq("invoice", invoice2)
  .maybeSingle();
const { data: inv3Rows } = await supporter.rpc("create_xazna_invoice", {
  p_campaign_id: campaign.id,
  p_amount_minor: AMOUNT_MINOR,
  p_ttl_minutes: 60,
});
const invoice3 = (Array.isArray(inv3Rows) ? inv3Rows[0] : inv3Rows).invoice;
created.push(invoice3);
const { data: nowCancelled } = await admin
  .from("xazna_invoices")
  .select("status")
  .eq("invoice", invoice2)
  .maybeSingle();
check(
  "a new invoice supersedes the earlier unpaid one",
  supersededRow?.status === "created" && nowCancelled?.status === "cancelled",
  `${supersededRow?.status} -> ${nowCancelled?.status}`,
);

// ── 10. Another supporter cannot read this invoice (RLS) ────────────────────
const other = createClient(url, anonKey, { auth: { persistSession: false } });
const { error: otherAuthErr } = await other.auth.signInWithPassword({
  email: "investor2@example.com",
  password: "password123",
});
if (!otherAuthErr) {
  const { data: leaked } = await other
    .from("xazna_invoices")
    .select("invoice")
    .eq("invoice", invoice);
  check(
    "another supporter cannot read the invoice",
    !leaked || leaked.length === 0,
  );
} else {
  console.log("SKIP second supporter account unavailable");
}

// ── Cleanup: remove everything this script created ──────────────────────────
const { data: madeRows } = await admin
  .from("xazna_invoices")
  .select("id, pledge_id")
  .in("invoice", created);

for (const row of madeRows ?? []) {
  await admin.from("xazna_invoices").delete().eq("id", row.id);
  if (row.pledge_id) {
    await admin.from("transactions").delete().eq("pledge_id", row.pledge_id);
    await admin.from("pledges").delete().eq("id", row.pledge_id);
  }
}
const { count: leftover } = await admin
  .from("xazna_invoices")
  .select("id", { count: "exact", head: true })
  .in("invoice", created);
check(
  "test invoices cleaned up",
  (leftover ?? 0) === 0,
  `leftover=${leftover}`,
);

console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
