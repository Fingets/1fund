// Live verification for the reservation slice (0021/0022) against the linked
// Supabase project — run with: node --env-file=.env.local scripts/verify-reservations.mjs
//
// Exercises the real anon-key path a supporter uses: sign-in, create_reservation
// (incl. the one-active-per-campaign upsert), RLS reads, cancel_reservation,
// re-reserve after cancel, and the negative guards (anon, absurd amount).
// Leaves only cancelled reservation rows behind (there is no client delete).

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anon) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );
  process.exit(1);
}

let failures = 0;
const ok = (name, cond, extra = "") => {
  console.log(
    `${cond ? "PASS" : "FAIL"}  ${name}${extra ? ` — ${extra}` : ""}`,
  );
  if (!cond) failures++;
};

const supabase = createClient(url, anon);

// ── negative: anon cannot reserve ────────────────────────────────────────────
{
  const { error } = await supabase.rpc("create_reservation", {
    p_campaign_id: "00000000-0000-0000-0000-000000000000",
    p_intended_amount: 100000,
  });
  ok("anon call rejected", !!error, error?.message);
}

// ── sign in as the demo supporter ────────────────────────────────────────────
{
  const { error } = await supabase.auth.signInWithPassword({
    email: "investor@example.com",
    password: "password123",
  });
  ok("sign in investor@example.com", !error, error?.message);
  if (error) process.exit(1);
}

const { data: campaigns } = await supabase
  .from("campaigns")
  .select("id, slug, name, status")
  .eq("status", "active")
  .limit(1);
const campaign = campaigns?.[0];
if (!campaign) {
  console.error(
    "No active campaign in the seeded DB (seed decay) — reseed or create a fixture.",
  );
  process.exit(1);
}
console.log(`using campaign: ${campaign.slug}`);

// ── create ───────────────────────────────────────────────────────────────────
let firstRef;
{
  const { data, error } = await supabase.rpc("create_reservation", {
    p_campaign_id: campaign.id,
    p_intended_amount: 250000,
  });
  const row = Array.isArray(data) ? data[0] : data;
  firstRef = row?.reservation_ref;
  ok("create_reservation", !error && !!firstRef, error?.message ?? firstRef);
}

// ── upsert: second reserve refreshes in place, same ref ──────────────────────
{
  const { data, error } = await supabase.rpc("create_reservation", {
    p_campaign_id: campaign.id,
    p_intended_amount: 400000,
  });
  const row = Array.isArray(data) ? data[0] : data;
  ok(
    "re-reserve keeps one active row + original ref",
    !error && row?.reservation_ref === firstRef,
    error?.message ?? `${row?.reservation_ref} vs ${firstRef}`,
  );
}

// ── RLS read: supporter sees own reservation with the refreshed amount ───────
let reservationId;
{
  const { data, error } = await supabase
    .from("campaign_reservations")
    .select("id, reservation_ref, intended_amount, status")
    .eq("campaign_id", campaign.id)
    .eq("status", "active");
  const rows = data ?? [];
  reservationId = rows[0]?.id;
  ok(
    "own active reservation readable, amount refreshed",
    !error && rows.length === 1 && Number(rows[0].intended_amount) === 400000,
    error?.message ?? JSON.stringify(rows),
  );
}

// ── guard: absurd amount rejected ────────────────────────────────────────────
{
  const { error } = await supabase.rpc("create_reservation", {
    p_campaign_id: campaign.id,
    p_intended_amount: 99000000000,
  });
  ok("absurd amount rejected", !!error, error?.message);
}

// ── interest stats reflect the reservation ───────────────────────────────────
{
  const { data, error } = await supabase
    .from("campaign_interest_stats")
    .select("reserved_interest_amount, reservers_count")
    .eq("campaign_id", campaign.id)
    .single();
  ok(
    "campaign_interest_stats reflects reservation",
    !error &&
      Number(data?.reserved_interest_amount) >= 400000 &&
      Number(data?.reservers_count) >= 1,
    error?.message ?? JSON.stringify(data),
  );
}

// ── cancel ───────────────────────────────────────────────────────────────────
{
  const { error } = await supabase.rpc("cancel_reservation", {
    p_reservation_id: reservationId,
  });
  ok("cancel_reservation", !error, error?.message);
}

// ── re-reserve after cancel gets a fresh row/ref, then tidy up ───────────────
{
  const { data, error } = await supabase.rpc("create_reservation", {
    p_campaign_id: campaign.id,
    p_intended_amount: 150000,
  });
  const row = Array.isArray(data) ? data[0] : data;
  ok(
    "re-reserve after cancel gets a new ref",
    !error && !!row?.reservation_ref && row.reservation_ref !== firstRef,
    error?.message ?? row?.reservation_ref,
  );
  if (row?.reservation_id) {
    await supabase.rpc("cancel_reservation", {
      p_reservation_id: row.reservation_id,
    });
  }
}

await supabase.auth.signOut();
console.log(failures ? `\n${failures} FAILURE(S)` : "\nall checks passed");
process.exit(failures ? 1 : 0);
