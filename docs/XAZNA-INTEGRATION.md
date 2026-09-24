# Xazna e-commerce integration

Implementation notes for the 1fund ↔ Xazna (AK Xalq bank) payment integration.

Built strictly from two sources, and nothing beyond them:

1. **"Инструкция по интеграции мерчентов в биллинговую систему E-commerce Xazna"** — the bank's 8-page integration instruction.
2. **`1fund_xazna_bank_questions_uz`** — 1fund's clarification request sent to the bank (28.07.2026).

> **Status: real checkout enabled in the Neon preview.** The owner requested
> real payment attempts and visible failures instead of a disabled UI.
> Bank credentials are still missing, so checkout returns an explicit error.
> No real bank charge has been verified. See [BANK-SETUP.md](BANK-SETUP.md).

---

## What the bank documented

### Checkout redirect

```
https://pay.xazna.uz/billing/universal
  ?merchantId={{merchantId}}   UUID, issued by Xazna
  &amount={{amount}}           Integer — "пересылается в сумах" (sums)
  &invoice={{invoice}}         String, unique payment reference
  &returnURL={{returnURL}}     Optional, where the user comes back to
```

This HTTPS universal link is the **only** documented way to open the payment
sheet. Per the product brief it opens the Xazna app on a supported device and
falls back to the web checkout otherwise. We deliberately do **not** synthesise
`xazna://`, Android intent URLs, iOS App Links, or any other scheme — none are
documented, so none are invented.

### Merchant API (Xazna → 1fund)

The bank calls **our** endpoint over HTTP Basic with JSON-RPC 2.0.
`POST /api/payments/xazna`

| Method     | Purpose                                         | Our behaviour                                                      |
| ---------- | ----------------------------------------------- | ------------------------------------------------------------------ |
| `get.info` | Amount + details for the payment sheet          | Reads the invoice; amount returned in the callback unit (tiyin)    |
| `pay`      | Apply a completed charge                        | Idempotently settles the invoice, creates the pledge + transaction |
| `check`    | Status of a transaction by `xaznaTransactionId` | `{ xaznaTransactionId, success: boolean }`                         |

Documented error codes: `-1` invoice not found, `-2` invoice already paid,
`-3` merchant temporarily unavailable, `-4` unknown error.

> **There is no merchant → Xazna status API in the instruction.** `check` is a
> method Xazna calls on _us_. Our `xazna_invoices` row — written only by the
> Basic-auth'd `pay` callback — is therefore the authoritative payment record,
> and `getXaznaPaymentStatus()` reads it. Nothing in the browser redirect is
> trusted.

---

## How it is implemented here

| Concern                                 | Location                                             |
| --------------------------------------- | ---------------------------------------------------- |
| Money conversion (integer-only)         | `services/xazna/amount.ts`                           |
| Env config + provisioning gate          | `services/xazna/config.ts`                           |
| JSON-RPC envelope + error catalogue     | `services/xazna/rpc.ts`                              |
| Invoice lifecycle, checkout URL, status | `services/xazna/invoice.ts`                          |
| Merchant API (bank-facing)              | `app/api/payments/xazna/route.ts`                    |
| Checkout server action                  | `app/supporter/payments/_actions/create-checkout.ts` |
| Review page                             | `app/supporter/projects/[id]/checkout/`              |
| Return page (4 states)                  | `app/supporter/payments/return/`                     |
| Schema, RPCs, idempotency               | `supabase/migrations/0025_*.sql`, `0026_*.sql`       |

### Money

Stored internally as **`amount_minor`: an integer count of tiyin** (1 UZS = 100
tiyin). No floating-point arithmetic anywhere in the path. Conversion happens
only at the edges, driven by explicit settings:

- `XAZNA_CHECKOUT_AMOUNT_UNIT` (default `UZS`) — the checkout URL leg
- `XAZNA_CALLBACK_AMOUNT_UNIT` (default `TIYIN`) — `get.info` / `pay`

Defaults follow the instruction as literally written. If the bank confirms
something different, it is an env change, not a code change.

### Invoice references

`INV` + 32 hex characters from `gen_random_uuid()` (CSPRNG-backed) — unique,
unpredictable, and never a sequential database id. The checkout URL is returned
**only after** the invoice row is committed.

### Idempotency

`pay` is a financial state change and the bank retries on network failure. All
of it runs inside `xazna_apply_payment()` under `SELECT … FOR UPDATE`:

| Situation                          | Outcome                               | Response to Xazna                      |
| ---------------------------------- | ------------------------------------- | -------------------------------------- |
| First valid call                   | `paid` — creates pledge + transaction | `{ code: 0, message: "success" }`      |
| Same txn id + amount replayed      | `duplicate` — no second pledge        | identical success                      |
| Already paid by a different txn id | `conflict`                            | `-2`                                   |
| Amount ≠ invoice amount            | `mismatch`                            | `-4` (no documented code — question 6) |
| Unknown invoice                    | `not_found`                           | `-1`                                   |
| Cancelled / expired invoice        | `cancelled` / `expired`               | `-4`                                   |

A `xazna_transaction_id` unique constraint guarantees one bank transaction can
never settle two invoices. An identical live checkout reuses its invoice. A different checkout does not
cancel one the bank may already be processing. Selected reward inventory counts
unexpired invoices as holds; protected reward terms cannot change during a hold
or after payment.

### Security

- HTTP Basic verified with `timingSafeEqual` on both halves.
- Credentials are server-only env vars; never `NEXT_PUBLIC_`, never logged, never
  in a URL. Exceptions go to Sentry **without** the request body.
- `returnURL` is always derived from our own canonical origin — a caller-supplied
  return target is never accepted (no open redirect).
- No card data ever touches 1fund; the bank collects it.
- `/api/` is disallowed in `robots.ts`; the return page is `noindex`.
- Invoice reads are RLS-scoped to the owning supporter.

### Feature flags — one source of truth

`PAYMENTS_ENABLED` (`constants/features.ts`, from `NEXT_PUBLIC_PAYMENTS_ENABLED`)
is enabled by default; explicit `false` is an emergency switch. Xazna adds no competing flag; it only
adds a **provisioning** condition (`isXaznaConfigured()` — are credentials
present?). Both must hold for money to move:

| `PAYMENTS_ENABLED` | Credentials | Behaviour                                                                        |
| ------------------ | ----------- | -------------------------------------------------------------------------------- |
| `false`            | any         | Reservation flow only. Checkout route redirects away; merchant API answers `-3`. |
| `true`             | missing     | No checkout URL is produced; merchant API answers `-3`.                          |
| `true`             | present     | Live Xazna payment flow.                                                         |

With payments off, the reservation path (`create_reservation`) is untouched and
no `xazna_invoices` row is ever created — so the two systems cannot produce
duplicate financial records.

---

## Open questions — must be answered before go-live

These are the blocking subset of the clarification document. Nothing in the code
guesses at them; each has an explicit, reversible default.

1. **Amount unit per leg.** Checkout says sums, `get.info`/`pay` say tiyin.
   Confirm all three. _(Current defaults: checkout=UZS, callbacks=TIYIN.)_
2. **`invoice` constraints.** Max length, allowed charset, uniqueness scope,
   expiry rules. _(We currently emit 35 chars matching `^[A-Za-z0-9_-]{8,64}$`.)\_
3. **JSON-RPC `id`.** Request examples use a string, response examples a number.
   _(We echo the received value verbatim, preserving its type.)_
4. **`pay` required params.** The table lists only `xaznaTransactionId`; the
   example also sends `invoice` and `amount`. _(We require all three.)_
5. **`pay.result.code` type.** Table says String, example shows `0`.
   _(We return a number.)_
6. **Error code for an amount mismatch / conflicting transaction id.** Not in the
   catalogue. _(We return `-4`; the clarification doc proposes `-5`.)_
7. **Duplicate `pay` expectation.** Confirm that replaying a settled transaction
   should return the original success. _(We do.)_
8. **Transaction status model.** `check` returns only `success: true/false`;
   a real status set (PENDING/PAID/FAILED/CANCELLED/EXPIRED/REVERSED…) is needed.
9. **Callback security.** IP allowlist, request signing/HMAC, timestamp/nonce
   replay protection, TLS minimums, credential rotation.
10. **Retry policy.** Timeout, retry intervals, attempt cap, which HTTP codes retry.
11. **Refund / reversal / cancellation.** Entirely absent from the instruction —
    and out of scope for this implementation.
12. **Settlement, commission, reconciliation.** Schedule, fee model, report format.
13. **Business model approval.** Written confirmation that Xazna supports a
    crowdfunding platform as merchant of record.

## Go-live gate

Real payments are enabled only when **all** of the following hold:

- [ ] Questions 1–10 answered in writing by the bank.
- [ ] Sandbox credentials issued and a full sandbox payment completed end to end.
- [ ] Duplicate-`pay` and amount-mismatch scenarios verified against the sandbox.
- [ ] Production credentials stored as server-only secrets (never `NEXT_PUBLIC_`).
- [ ] `NEXT_PUBLIC_PAYMENTS_ENABLED=true` set deliberately, with a redeploy.
- [ ] Refund/reversal process agreed with the bank (out of scope for the code).
- [ ] Written confirmation of the crowdfunding business model (question 13).

## Neon payment rollout — 24 September 2026

Database migrations 0041–0044 apply paid-only private Telegram access, atomic
payment notifications, manual refund records, active-supporter invoice creation,
reward holds and confirmed-payment public totals. Both staging and the prepared
future-production Neon database now have 44 migrations. No Supabase deployment
is needed. The live domain remains on the earlier release until cutover.

The return page polls pending confirmation, shows the invite only for a paid
record, and retains a project-page link. Payment history and rewards read real
Neon invoices/pledges. Sample payment histories and time-based payout-status
estimates were removed. Refund completion is an admin bookkeeping operation
after the bank has processed the transfer; there is no refund API call.
