-- 0032: Disable legacy finance for the no-payment reservation MVP.
--
-- create_pledge (0002/0007/0015) and create_xazna_invoice (0026) predate the
-- reservation model and remain callable by any ordinary authenticated client
-- (create_xazna_invoice never even required role = 'supporter'). Both write
-- pledges/invoices directly under the caller's own session, which lets a
-- direct Data API/RPC call fabricate financial records the MVP promises never
-- exist (PAY-001..PAY-004). Payments stay behind PAYMENTS_ENABLED at the UI
-- layer already; this migration closes the same door in Postgres so a flag
-- flip in the browser is not enough to reach it.
--
-- xazna_apply_payment is already service-role-only (0026) and is left as is:
-- the bank-facing callback route stays a safe dormant surface per PAY-007.
-- admin_settle_campaign / admin_advance_payout / admin_initiate_refund /
-- admin_complete_refund / admin_set_pledge_fulfillment remain is_admin()-gated
-- SECURITY DEFINER RPCs (their own admin-only writes) and are out of scope —
-- campaign settlement/ledger design is a later roadmap task, not this one.

-- ── Ordinary-client pledge insertion ────────────────────────────────────────
-- No replacement policy: RLS defaults to deny once the permissive policy is
-- gone, closing the path for both anon and authenticated. SECURITY DEFINER
-- functions owned by the migration role (xazna_apply_payment, and any future
-- settlement RPC) are unaffected — they bypass RLS as the function owner, not
-- the caller.
drop policy pledges_insert on pledges;

-- Defense in depth against the table-level default grants older hosted
-- Supabase projects (this one included) provisioned automatically before RLS
-- policies existed. UPDATE/DELETE never had a matching policy, so they were
-- already unreachable; revoking the grants removes the capability outright
-- rather than relying solely on RLS to deny it.
revoke insert, update, delete on table public.pledges from authenticated, anon;

-- ── Legacy pledge RPC ────────────────────────────────────────────────────────
revoke execute on function create_pledge(uuid, numeric, uuid)
  from public, anon, authenticated;

-- ── Xazna invoice creation (supporter-initiated payment start) ─────────────
-- Already closed to anon/public in 0026; close the authenticated grant too so
-- the RPC cannot be invoked at all while payments are disabled. Re-granting
-- this (with a proper is_supporter() check added) is future payment-phase
-- work, not this migration.
revoke execute on function create_xazna_invoice(uuid, bigint, uuid, integer)
  from authenticated;
