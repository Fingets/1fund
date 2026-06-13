# E3 — Payments, Settlement & Email — Plan

**Stack:** the app stays **Next.js 16 + Supabase** on **Vercel**. E2 (auth + all CRUD on Supabase) is done; **E3 turns the copy-only money model into a working payment + settlement system** over the schema that `0001` already designed for it (`pledges`/`transactions`/`refunds`/`payouts` + the money-state enums). E3 _drives_ those states — it does not re-model them.

This doc is the execution roadmap (like `E2-PLAN.md`): the slice sequence, the firm architecture calls, the **buildable-now vs needs-provisioning** split, and the gotchas the research surfaced. Derived from a web-grounded research + design pass over the Payme Merchant API, the Click SHOP-API, and Supabase email/scheduling.

---

## The split (read this first)

Most of E3 is buildable **now, with zero merchant credentials** — the all-or-nothing settlement engine is the product's defining mechanic and lives entirely in Postgres. Only the live gateway wiring needs you to provision externals.

**Buildable now (no creds):** E3.0–E3.7 — the settlement engine + scheduler, the pledge-lifecycle pivot, the founder payout/refund tracker + supporter payment-history on real rows, email-confirmation _code_, the provider-agnostic capture abstraction + a sandbox/mock adapter (so the pledge flow writes AND confirms a real `transactions` row without a gateway), and the E2-deferred founder verification surface.

**Needs you to provision (gated):** E3.8–E3.10 — live Payme/Click adapters + webhooks, flipping email confirmation _on_, and the settlement side-effect drain (real gateway refunds + emails). See **Provisioning gate** below.

---

## Architecture decisions (firm)

- **Settlement = in-DB `pg_cron` → `SECURITY DEFINER settle_due_campaigns()`**, not Vercel Cron. Keeps the privileged multi-table write inside Postgres (consistent with `create_pledge`/`submit_kyc`), needs no public endpoint, no `CRON_SECRET`, no service-role key over the wire; the schedule lives in a numbered migration. Vercel Cron is reserved for the **side-effect tail** (E3.10) that must reach outside Postgres (gateway refund calls + emails).
- **One `PaymentProvider` interface** (`services/payments/provider.ts`) with `payme` / `click` / `mock` adapters, registry-dispatched on the `payment_gateway` enum. Route handlers own JSON-RPC/form framing, auth, and idempotency; the money-state mutations live in `SECURITY DEFINER` RPCs (`capture_transaction` / `fail_transaction` / `refund_transaction`) called via the **service-role** client, so "flip pledge + write transaction/refund row" stays one atomic DB transaction. **These RPCs + `settle_due_campaigns` are GRANTed to `service_role`/`postgres` ONLY — never `authenticated`** (a backer must never self-capture or self-settle).
- **One webhook route per provider**, `runtime = "nodejs"`, **outside the proxy's protected prefixes** (`/founder`, `/supporter`) so unauthenticated gateway POSTs aren't redirected to `/login`: `app/api/payments/payme/route.ts` (single JSON-RPC endpoint, **always returns HTTP 200** — errors go in the JSON-RPC `error` object; non-200 = transport error + retries) and `app/api/payments/click/{prepare,complete}/route.ts` (form-urlencoded). **Payment is final only on Payme `PerformTransaction` / Click `Complete error=0` — never on the return-URL redirect.**
- **Idempotency = `transactions.gateway_ref` UNIQUE**, keyed on the gateway's own txn id (Payme 24-hex / Click `click_trans_id`). Gateways retry on lost responses, so every handler re-validates and returns the same result instead of creating a second row.
- **Pledge lifecycle pivot (E3.0):** `create_pledge` starts pledges as **`pending`** and writes the `transactions` row at pledge time; the gateway webhook (or the mock adapter) confirms it to **`captured`**. **`campaign_stats.funds_raised` counts `authorized`+`captured` but NOT `pending`**, so abandoned checkouts never inflate the goal. This view + RPC must land in lockstep with a type regen.
- **Email = Supabase Auth's built-in lifecycle** (`enable_confirmations` in `config.toml` + dashboard) over **custom SMTP from a real provider** — no custom email table/service. Custom SMTP is a **hard prerequisite** before flipping confirmations on (the built-in sender is team-only + throttled).
- **No `payment_methods` table** — Payme/Click host the card capture (PCI scope stays with them), so one-time hosted checkout needs no stored cards. Refunds carry **no fee** (full pledge); payouts apply the **5% creator fee** on captured gross at settlement — both already in `0001`.

---

## Migration / slice sequence (lowest-risk first)

- [ ] **E3.0 Pledge lifecycle + transaction-at-pledge-time** — migration `0005`: `create_pledge` gains a `p_gateway` arg, inserts the pledge as `pending`, and writes a `transactions` row (`gateway`, `amount`, `status:'pending'`, `gateway_ref` null) in the same atomic txn; update `campaign_stats.funds_raised` to exclude `pending`; regen types. _Schema pivot everything else depends on._ (no creds)
- [ ] **E3.1 All-or-nothing settlement RPC** — migration `0006`: `settle_due_campaigns()` (`SECURITY DEFINER`, GRANT service_role only). For each `active` campaign past `deadline` (UTC-explicit): goal met → `successful`, pledges `authorized`/`captured`, create `payouts` row (gross = captured sum, 5% fee, net); goal missed → `ended`, create `refunds` (full amount) per captured pledge + pledge → `refunded`. Idempotent via `payouts.campaign_id`/`refunds.pledge_id` UNIQUE + status guards. (no creds) — depends on E3.0
- [ ] **E3.2 Settlement scheduler** — migration `0007`: enable `pg_cron`, `cron.schedule('settle-due-campaigns','*/15 * * * *', 'select settle_due_campaigns();')`. (no creds) — depends on E3.1
- [ ] **E3.3 Founder payout/refund tracker on real rows** — swap `payout-status-tracker.tsx` off its days-since-end mock heuristic onto the real `payouts` row + `refunds`, via `services/payout-service.ts`. (no creds) — depends on E3.1
- [ ] **E3.4 Supporter payment-history + receipts on real rows** — replace `use-transaction-details.ts` (mock `pledgeHistory.json`) with a Supabase read joining `pledges`→`transactions`→`refunds` (RLS `txn_read`/`refunds_read`); fill the payment block in `use-history-data.ts`; delete `mock/pledgeHistory.json`. (no creds) — depends on E3.0
- [ ] **E3.5 Email confirmation + recovery (code)** — `enable_confirmations` in `config.toml`; `app/auth/confirm/route.ts` exchanges the code for a session then role-routes; wire the existing `needsConfirmation` flag + register UI to a "check your email" state; add password reset. _Code lands without creds; tested locally against the CLI Inbucket inbox. Flipping it ON is gated on SMTP._ (code: no creds)
- [ ] **E3.6 Provider-agnostic capture abstraction + mock adapter** — `services/payments/provider.ts` interface + registry; `MockAdapter` that on pledge-confirm synchronously drives the real state machine (writes `gateway_ref`, transaction→`confirmed`, pledge→`captured`) via the `capture_transaction` RPC. Lets the whole pledge→capture→settle flow run end-to-end with no gateway. (no creds) — depends on E3.0
- [ ] **E3.7 E2-deferred founder verification surface** — founder settings Verification tab backed by the existing `submit_kyc`/`getMyKyc`; OTP/2FA/session-timeout shown as a disabled "coming soon" shell (SMS provider is out of E3 core). (no creds)
- [ ] **E3.8 Payme JSON-RPC webhook adapter** — `services/payments/payme-adapter.ts` (`buildCheckoutUrl` → base64 `m;ac.order_id=<txn_ref>;a=<amount×100>` at `checkout.paycom.uz`) + `app/api/payments/payme/route.ts` (Basic-auth `Paycom:PAYME_KEY`; `CheckPerformTransaction`/`CreateTransaction`/`PerformTransaction`/`CancelTransaction`/`CheckTransaction`/`GetStatement`; always HTTP 200; amounts in **tiyin**). **[NEEDS PROVISIONING]** — depends on E3.6
- [ ] **E3.9 Click Prepare/Complete webhook adapter** — `services/payments/click-adapter.ts` + `app/api/payments/click/{prepare,complete}/route.ts` (MD5 sign verify; money final on `Complete error=0`). **[NEEDS PROVISIONING]** — depends on E3.6
- [ ] **E3.10 Settlement side-effect drain** — Vercel Cron → `app/api/cron/settle-sideeffects/route.ts` (Bearer `CRON_SECRET`) drains rows the settle RPC produced: real gateway refunds/captures + confirmation/settlement emails. **[NEEDS PROVISIONING]** — depends on E3.8/E3.9

After each slice: `tsc` + `lint` + `check:messages` + `build` + a live check against the seeded DB, then tick the box and commit `feat(e3.N): …`.

---

## What you need to provision (gate for E3.8–E3.10)

1. **Payme merchant account** — register at `business.payme.uz`, create a **one-time** (e-commerce, not recurring) web cashier with the account field configured as **`order_id`**. Provide `PAYME_MERCHANT_ID` (24-hex), production `PAYME_KEY`, and `PAYME_TEST_KEY` (sandbox at `test.paycom.uz`).
2. **Click SHOP-API merchant** (not "Click Pass") — manual KYC-gated onboarding at `merchant.click.uz`; **start early (calendar lead-time)**. Provide `CLICK_MERCHANT_ID`, `CLICK_SERVICE_ID`, `CLICK_MERCHANT_USER_ID`, `CLICK_SECRET_KEY`; register the Prepare + Complete URLs in the cabinet.
3. **A public HTTPS deployment** — both gateways call our server from fixed IPs to a TLS URL; localhost won't work. Provision the Vercel production deploy (or a tunnel for sandbox dev) and set Supabase Auth **Site URL + Additional Redirect URLs** (prod + preview).
4. **A transactional email provider** (Resend / SES / Postmark / SendGrid) with the 1Fund sending domain verified (SPF + DKIM + DMARC) and SMTP creds entered in **Supabase Auth → SMTP Settings _before_ flipping `enable_confirmations` on** — otherwise real signups silently get no mail (the #1 launch trap). Also raise the auth-email rate limit before a launch spike.
5. **Decisions to make:** (a) **fee handling** — is the supporter's 2% processing fee added on top of `pledge.amount` at checkout (which breaks a naive `amount == pledge.amount` check in `CheckPerformTransaction`/`Prepare`) or absorbed? Align the payout gross/net math accordingly; (b) **refund policy** when Payme returns `-31007` ("service delivered") on a post-deadline all-or-nothing refund — do we force it? (c) which **provider first** (Payme has a true server-contract sandbox; Click's emulator runs against real creds/cards — gate behind a flag + minimal amounts).

Secrets go in the gitignored `.env.local` + Vercel env, never committed (same as the E2 keys).

---

## Risks / gotchas (from the research)

- **The E3.0 lifecycle change is load-bearing** — if `campaign_stats` keeps counting `pending`, or the settle RPC's capture branch disagrees with the pledge-time path, `funds_raised` double-counts or misses funds. Land the view filter + RPC + type regen together.
- **Settlement must be idempotent + concurrency-safe** — a re-run or overlapping cron tick must not double-pay; rely on the UNIQUE constraints + status guards + per-campaign transactions + UTC-explicit deadline comparison.
- **Payme:** amounts are **tiyin (UZS×100)** everywhere (off-by-100 → silent `-31001`); **always return HTTP 200** (non-200 = `-32400` + retries); the `ac.order_id` field name must match the cashier config exactly; re-verify the Basic-auth login literal (`Paycom`) and the duplicate-active-transaction error code against the live cabinet before coding.
- **Click:** the MD5 signature is over raw concatenated fields in exact order (`secret_key` right after `service_id`; Complete inserts `merchant_prepare_id` before amount) — reformatting the amount string is the classic mismatch bug; money is final **only** on `Complete error=0`; no true sandbox (emulator uses real creds/cards) → gate behind a flag + minimal amounts.
- **Email:** flipping "Confirm email" ON without custom SMTP means real users never get the link and can't log in — strict ordering: **SMTP live → then flip the toggle**; the redirect allowlist must include prod + preview or `{{ .ConfirmationURL }}` breaks.
- **Webhook routes run through the proxy matcher** (`updateSession` on every non-static path) — they're outside the protected prefixes so won't redirect, but confirm `updateSession` is a no-op pass-through for unauthenticated gateway POSTs and doesn't mangle the form/JSON body.
