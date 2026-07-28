# 1Fund — Soft-Launch Plan (verified, phased)

**This supersedes `LAUNCH-PLAN.md` + `LAUNCH-READINESS.md`** (both written 11 Jun
2026, before most of E2 shipped, so their "everything is fake / plaintext
passwords / nothing saves" framing is **stale**). This plan is sequenced from a
**verified code audit on 14 Jun 2026** (14-agent sweep of the actual code, not
the doc status claims).

**Calibration (decided 14 Jun 2026):**

- **Target = soft launch, NO real money yet.** Real payments, the all-or-nothing
  settlement engine, the real KYC/identity provider, OFD fiscal receipts, and AML
  are **deferred off the soft-launch gate** → they live in **Track 2** (built in
  parallel, gated on the legal/merchant track, and shipped at a later real-money
  launch).
- **Legal/business track is already in motion** (company registration, fund-holding
  legal opinion, Payme/Click onboarding) → treated as a **parallel track**;
  engineering is sequenced to be ready when credentials land, and is **not**
  blocked by it.

**How to use** (same as `PLAN.md`/`E2-PLAN.md`): `[x]` done · `[~]` in progress ·
`[ ]` todo. Work top-to-bottom _within_ a phase. `🔒 GATE` = blocked on an external
dependency. File targets + "done when" on each task. Verify with the existing
gates: `tsc --noEmit` + `lint` + `check:messages` + `build` + a live click-through
against the seeded DB.

---

## The reframe — what is ALREADY real (the verified baseline)

The starting point is much further along than the old launch docs say:

- **Auth is real Supabase** — hashed passwords, `signInWithPassword`, server-side
  session gate in `proxy.ts`, consent + 18+ checkboxes at signup, real
  change-password. No `app/api/*` routes, no plaintext, no committed personal logins.
- **Campaign creation inserts for real** — `services/campaign-service.ts` writes
  campaign + tiers + milestones + team under owner-scoped RLS.
- **Most authenticated reads are live** — both dashboards, supporter rewards +
  history-list, founder projects-list + supporters tab, pledge confirmation — all
  read the logged-in user's real RLS-scoped rows.
- **Engagement is real** — messages, notifications, referrals (E2.10–E2.12) +
  KYC-submit RPC (E2.13).
- **Reward-tier oversell guard is real** — atomic, concurrency-safe (`0002`).
- **E1 launch-hardening shipped** — responsive shells + mobile drawer, public
  `/campaigns/[slug]` pages, SEO basics, consent, in-app support contact.

So this plan is **not** "build the backend." It's: **finish the Supabase
migration, delete every "looks-real-but-fake" surface, complete accounts + email,
make created campaigns whole, add minimum moderation, and harden/polish.**

---

## ⚠️ Upstream decision that forks Phase S2 — pledge behavior

A no-money launch must **not** present fake money state as real. Today clicking
"pledge" inserts a `pledges` row as `authorized`, and `campaign_stats.funds_raised`
counts `authorized`, so **every funding total is inflated by un-paid pledges**
(`supabase/migrations/0002_create_pledge.sql:70` + `0001_initial_schema.sql:339`).

**Recommended (assumed below): convert the pledge CTA to "Reserve / Notify me"
(no charge) and stop rendering `funds_raised` as money** (show interest / backer
count, or hide the money bar). This fully defers the E3.0 lifecycle pivot to
Track 2 and removes the inflated-totals problem.

- [ ] **D0. Confirm pledge behavior** — Reserve/Notify (recommended) · keep a
      clearly-labeled demo pledge · disable pledging entirely. _Drives S2.5._

---

# Track 1 — Soft-launch path (engineering, no external blockers)

## Phase S0 — Decisions + unblockers _(days; kick off in parallel)_

- [ ] **S0.1 Provision transactional email / SMTP.** Stand up a provider
      (Resend/SES/Postmark) and enter SMTP creds in Supabase Auth → SMTP Settings.
      _Keystone — gates all of S1._ Today `[auth.email.smtp]` is fully commented out
      (`supabase/config.toml:237-244`).
      Done when: a test email sends from the project's own sender domain.
- [ ] **S0.2 Staging/prod separation + seed guard.** Create a separate **staging**
      Supabase project; add a hard guard to `scripts/seed.mjs` so it refuses to run
      against prod (`if (process.env.NODE_ENV === 'production') throw`). _(Audit: one
      project for everything + a destructive reseed reading `.env.local` is a
      data-loss risk; Vercel Preview currently shares prod env.)_
      Done when: `npm run seed` cannot touch prod; preview/staging point at the
      staging project.
- [ ] **S0.3 Fee-copy reconciliation.** Pick ONE creator-fee number and make copy
      consistent (display-only; not enforced until Track 2). Today: Terms §7 +
      landing FAQ say **7%**, DB default is **5%**, founder tracker hardcodes **7%**.
      Files: `app/terms-conditions/page.tsx:262-270`, `messages/en/landing.json:63`,
      `messages/en/founder-project-detail.json:36`,
      `app/founder/projects/[id]/_components/payout-status-tracker.tsx:20`,
      `supabase/migrations/0001_initial_schema.sql:254`.
- [ ] **S0.4 Cheap product decisions** (record in this doc):
      **default language** (EN now; market is UZ/RU); **demo build-vs-hide** list
      (saved-campaigns, header search, 2FA). _(These were `LAUNCH-PLAN.md` open
      decisions — now lighter without money.)_

## Phase S1 — Accounts completeness + email 🔒 GATE: S0.1 (SMTP)

- [ ] **S1.1 Password reset.** Replace the "coming soon" toast
      (`app/login/page.tsx:232`, `messages/en/auth.json:16`) with a real flow:
      `supabase.auth.resetPasswordForEmail` request page + an
      `app/auth/confirm` (or `/reset-password`) callback page; add `resetPassword`
      to `services/auth-service.ts`; i18n the new strings (en/uz/ru).
      Done when: a user can reset and log in with the new password end-to-end.
- [ ] **S1.2 Email confirmation.** Flip `enable_confirmations` **on** in the remote
      project _after_ S0.1, add `app/auth/confirm/route.ts` to exchange the code +
      role-route, and wire the already-present `needsConfirmation` flag
      (`services/auth-service.ts:40`, `app/register/page.tsx:106-110`) into a "check
      your email" register state.
- [ ] **S1.3 Notification emission layer.** Notifications are currently only ever
      created by the seed (`scripts/seed.mjs:394`) — no app path or trigger emits
      one. Add `SECURITY DEFINER` RPCs or DB triggers that insert a `notifications`
      row on real events (new message, project update, reserve/pledge). _(RLS has no
      client insert policy by design — creation must come from a trusted path.)_
      Done when: acting on a real event produces a real notification for the recipient.
- [ ] **S1.4 Auth hardening.**
  - [ ] Add **server-side role** enforcement (currently `proxy.ts` only checks
        authenticated, not founder-vs-supporter — `utils/supabase/middleware.ts:11,54-62`).
  - [ ] Raise the remote project's `minimum_password_length` to 8 + set
        `password_requirements` (today 6 / none — `config.toml:182,185`).
  - [ ] **Wire or remove** the orphaned account-deletion UI (`danger-zone.tsx` is
        imported nowhere). If kept: a service-role/RPC deletion path + render it.
  - [ ] **Remove the fake** 2FA + session-timeout toggles (UI-only per
        `app/founder/settings/_hooks/use-settings-forms.ts:46`) — don't imply
        security that doesn't exist.

## Phase S2 — Finish the Supabase migration + honesty pass _(core of a no-money launch)_

Ordered by leverage.

- [ ] **S2.1 Founder project-detail page → real campaign by slug.** _(Highest
      leverage.)_ `useProjectData` is `founderProjects.find(...)`
      (`app/founder/projects/_hooks/use-projects-data.ts:125-131`), so a real
      wizard-created campaign renders **not-found** at
      `app/founder/projects/[id]/page.tsx:53`. Fetch the founder's real campaign by
      slug; migrate the **Analytics** + **Supporters** tabs off
      `projectSupporters.json` (`project-analytics-tab.tsx:27`,
      `project-supporters-tab.tsx:16`) onto live pledges (the standalone supporters
      page already proves the read), or hide them for v1.
      Done when: a created campaign opens its real detail page; **then delete the
      ~6 `MOCK_ID_BY_SLUG`/`SLUG_BY_MOCK_ID` bridges** (`notifications-service.ts`,
      `use-dashboard-data.ts`, `use-supporters-data.ts`, `use-projects-data.ts`,
      `use-reward-tiers.ts`, `use-project-updates.ts`).
- [ ] **S2.2 Founder analytics page → live or labeled.** `use-analytics-data.ts:14-20`
      returns `founderAnalytics.json` verbatim, **unscoped, with no "illustrative"
      label** — a founder reads fabricated numbers as their own. Compute
      funding-over-time + reward-tier breakdown + supporters-growth + milestone
      completion from the founder's live pledges/tiers/milestones; drop the
      view/conversion columns (no event data exists) or label them clearly.
- [ ] **S2.3 Supporter updates-feed + history-detail → real rows.**
      `use-campaign-updates-feed.ts:8-9` reads mock JSON (the real `campaign_updates`
      table exists — just rewire to: my pledges → campaign_ids → updates).
      `app/supporter/history/[id]/_hooks/use-transaction-details.ts:7` reads
      `mock/pledgeHistory.json` — rebuild from the real `pledges` row (+ tier +
      campaign); **delete `mock/pledgeHistory.json`**.
- [ ] **S2.4 Fix sitemap + JSON-LD 404s.** `app/sitemap.ts:22-29` and
      `components/landing/structured-data.tsx:32-37` emit `/campaigns/{numericId}`
      from mock JSON, but the public page resolves by **slug** → every emitted URL
      404s. Repoint both at live slugs (`listCampaignSlugs` already exists at
      `app/campaigns/[id]/_data/get-campaign.ts:82`).
- [ ] **S2.5 Funds-raised honesty** _(implements D0)._ If Reserve/Notify: convert
      the pledge CTA + modal to no-charge reserve, and **stop rendering `funds_raised`
      as money** (interest/backer count, or hide the money bar). Update the "mock
      pledge simulation" copy (`messages/en/supporter-project-detail.json:68`).
- [ ] **S2.6 Delete remaining fake-data surfaces.**
  - [ ] **Fake US saved cards** — `app/supporter/settings/_components/payment-methods-section.tsx:33-53`
        (setTimeout + "Visa •••• 4242"). The chosen hosted-checkout model stores **no
        cards** (`E3-PLAN.md:27`), so remove this surface. _(Verify whether it's even
        rendered before prioritizing — may be dead.)_
  - [ ] **Fake founder-settings "Verified" KYC badge** —
        `app/founder/settings/_components/verification-tab-content.tsx:35-69` (setTimeout
        → local "verified", contradicts the real profile status). Wire to the real
        `useKyc` hook (as the founder _profile_ already does) or hide.
  - [ ] **Fabricated supporter trend deltas** — hardcoded `12.5% up` / `+2` /
        `campaignsSaved:0` in `app/supporter/dashboard/_components/summary-cards.tsx:27-35`.
  - [ ] **Landing social-proof** — decide per section: live query or keep the
        "illustrative"/"sample" labels (`testimonials.tsx`, `recently-funded-ticker.tsx`,
        `stats-bar.tsx`). The `testimonials` table exists + is public-readable but
        unused.
  - [ ] **Dead code** — `ZERO_ANALYTICS`/`AnalyticsSection` (never mounted), the two
        orphaned supporter hooks, the seeded growth/market/roadmap overlay
        (`STARTUP_GROWTH_DATA`) — delete or decide to model.

## Phase S3 — Campaign completeness + media

- [ ] **S3.1 Supabase Storage for media.** No bucket exists; cover-image upload is a
      **no-op toast** (`app/founder/projects/create/_hooks/use-create-project-form.ts:141-143`)
      so created campaigns have **no image anywhere**, and team photos are base64
      data-URLs in a text column (`:106-118`, written at `campaign-service.ts:108`).
      Provision a `campaign-media` bucket + RLS policies; wire real uploads; set
      `thumbnail_url` on create.
      Done when: a created campaign shows its real cover on browse + public detail.
- [ ] **S3.2 `next/image` config.** `next.config.ts` is empty — add
      `images.remotePatterns` for the Storage host and migrate `campaign-image.tsx`
      off the raw `<img>` so campaign photos are optimized/lazy on mobile.
- [ ] **S3.3 Edit-campaign page.** No edit route exists (create-only;
      `services/campaign-service.ts` has no update fn). Build
      `app/founder/projects/[id]/edit` + `updateCampaign()` (RLS `campaigns_write`
      already owner-scoped); include milestone/team edit (currently insert-only).
- [ ] **S3.4 Draft-save + (optional) submit-for-review.** Wire a `draft` save path
      (the wizard only has `handleSubmit`; `createCampaign` hardcodes `status:'active'`
      at `campaign-service.ts:59`). Submit→review wiring depends on S4.1.

## Phase S4 — Minimum moderation + safety _(needed once campaigns are public, even with no money)_

- [ ] **S4.1 Campaign approval gate.** Today campaigns auto-publish to `active`;
      **Terms §5.3 explicitly promise review** (`terms-conditions/page.tsx:209-217`).
      Either build a real `submitted→active` gate (write `submitted`, add a reviewer
      approve/reject transition via service-role/RPC) or adopt documented
      trusted-auto-approve for soft launch — **and align the Terms copy to whatever
      ships.**
- [ ] **S4.2 Minimal admin/staff surface.** No admin role/route exists
      (`user_role` enum is only founder/supporter, `0001:21`). Add a gated internal
      tool: campaign queue, **suspend/ban** (enforce the dead `account_status` at
      login/middleware/RLS — `profiles.status:50`), content takedown, **KYC review
      queue** (so submitted KYC can ever resolve).
- [ ] **S4.3 Self-pledge / abuse guard.** `create_pledge` only checks `status='active'`
      (`0002:35-39`); add `raise if backer = campaigns.owner_id` (+ basic velocity
      limits). Self-pledging is banned in the Code of Conduct but unenforced.

## Phase S5 — Hardening, observability, polish, i18n _(soft-launch gate)_

- [ ] **S5.1 Security.** Rate-limit/bot-protect auth + reserve + KYC-submit; add
      **security headers / CSP / HSTS / frame-ancestors** (next.config is empty);
      harden `next.config`.
- [ ] **S5.2 Ops + data safety.** Confirm **backups/PITR** + a short DR runbook
      (RPO/RTO); add a **cookie-consent banner** (none exists; required once analytics
      lands + for EU-hosted Supabase); a light **audit log** of admin actions.
- [ ] **S5.3 Observability.** Add **Sentry** (client+server+edge) + `app/error.tsx`
      / `app/global-error.tsx` boundaries with a "contact support" fallback (none
      exist today). Add **product analytics** with funnel events (view → reserve →
      signup → KYC-submit).
- [ ] **S5.4 CI/CD + first tests.** Add a GitHub Actions workflow gating
      `tsc --noEmit` + `eslint` + `check:messages` + `build` on every PR (none today;
      no `.github/`). Add first tests: RLS read/write policies, `create_pledge`
      tier-match + not-oversold, `submit_kyc` can't-self-verify, and a register→login
      smoke (Vitest + Playwright).
- [ ] **S5.5 Mobile + a11y polish.** Stack the detail/public **`ProjectHeader`** at
      `<sm` (button clips at ~360px — `project-header.tsx:40-69`, your main shareable
      surface); fix tablet **stat-card** clipping (`summary-card.tsx:40-42`); gate
      animations on `prefers-reduced-motion` (only Lenis is — `animated-text.tsx`,
      113 framer-motion files); add chart **aria/data-table** fallbacks
      (`funding-progress-chart.tsx:65`); add a **skip-link**.
- [ ] **S5.6 Performance.** Consolidate the two charting libs (chart.js + recharts
      both bundled) + lazy-load below-the-fold charts.
- [ ] **S5.7 i18n finishing.**
  - [ ] **Fix the chart `$`→UZS currency bug** — founder funding charts label UZS
        amounts with `$`/`k` (`use-chart-options.ts:47,66`; pass a UZS formatter).
  - [ ] Make dates locale-aware (~25 hardcoded `en-US`; `utils/date.ts:12`,
        `utils/format.ts:54`, both dashboard hooks).
  - [ ] Map GoTrue auth errors off **error codes**, not English substrings
        (`app/login/page.tsx:87-100`, `register:118-123`).
  - [ ] Apply the **default-language** decision (S0.4).
- [ ] **S5.8 Native UZ/RU review** 🔒 GATE: legal pages finalized (parallel track).
      Catalog is full-parity draft (`check:messages` green, ~1235 keys) but
      AI-translated — native review **after** legal copy settles so legal text isn't
      translated twice.

---

# Track 2 — Money + identity engine _(parallel; build now, no credentials needed)_

Since the legal/merchant track is in motion, pre-build the credential-free ~80% so
the **real-money launch** is a fast follow, not a fresh project. Full slice detail +
gotchas live in **`E3-PLAN.md`**; this is the ordering relative to the soft launch.

**Buildable now (no creds):**

- [ ] **T2.1** E3.0 pledge-lifecycle pivot — `create_pledge` inserts `pending` +
      writes a `transactions` row; `campaign_stats.funds_raised` counts only paid.
      _(Overlaps S2.5; if Reserve/Notify ships in S2, this is the swap-back point.)_
- [ ] **T2.2** E3.1/E3.2 all-or-nothing settlement engine — `settle_due_campaigns()`
      RPC (success → payout + 5% fee; fail → full refunds) + `pg_cron`; idempotent.
- [ ] **T2.3** E3.6 provider-agnostic capture abstraction + **mock adapter** (drives
      the real state machine end-to-end with no gateway → settlement is fully testable).
- [ ] **T2.4** E3.3/E3.4 founder payout tracker + supporter payment-history on real
      `payouts`/`transactions`/`refunds` rows (replaces the days-since-end mock +
      the history-detail payment block).
- [ ] **T2.5** KYC depth — document upload + private Storage + a **verifier review
      queue**; gate payouts on verified KYC. _(The identity-provider integration —
      MyID/biometric — waits on legal's data-residency answer.)_

**Gated on the legal/merchant track (→ real-money launch, a later gate):**

- [ ] **T2.6** 🔒 E3.8/E3.9 Payme + Click adapters + webhook routes.
- [ ] **T2.7** 🔒 E3.10 settlement side-effect drain (real gateway refunds +
      confirmation/settlement emails) + extend `notification_type` with refund/payout.
- [ ] **T2.8** 🔒 OFD fiscal receipts, AML/sanctions + pledge/payout limits, flip
      email confirmation on, audit/immutable money ledger + reconciliation reporting.

---

## Critical path + cross-cutting notes

- **Track 1 has no external blockers** — start S0 today. The only Track-1 waits are
  S5.8 native review (after legal pages finalize) and S4.1 Terms alignment.
- **SMTP (S0.1) is the keystone** — it unblocks S1.1 reset, S1.2 confirmation, and
  (Track 2) settlement notices + login alerts. Strict ordering: SMTP live **before**
  flipping confirmations on, or real users get no link and lock themselves out.
- **The founder-detail-page migration (S2.1) is high-leverage** — it cascades into
  deleting ~6 mock bridges and unblocks fixing the SEO 404s.
- **Launch rule against the recurring trust hazard:** every surface either does the
  real thing or is cleanly hidden / labeled illustrative. No half-built surface may
  present false money/identity state to a real user (fake cards, fake KYC badge,
  fake analytics, inflated totals, fabricated testimonials).
- **The money tables are designed but 0% wired** — payments, supporter portfolio
  detail, founder payouts, refund notices all share the same Track-2 settlement core;
  they are not independent.

---

## Soft-launch checklist — definition of done

Launch the no-money soft launch when **all** are true:

- [ ] Real campaigns render correctly **everywhere** (founder detail + analytics +
      tabs, supporter feed + history detail) — no mock-id 404s, no `not-found` on
      created campaigns. → S2
- [ ] No surface shows fabricated money/identity/analytics state as real. → S2.5/S2.6
- [ ] Accounts are complete: password reset + email confirmation work; server-side
      role gate; no fake security toggles. → S1
- [ ] Created campaigns are whole: real photo upload + an edit page. → S3
- [ ] A minimum moderation + suspend/takedown + self-pledge guard exists, and the
      Terms match what's built. → S4
- [ ] Security headers/CSP, rate limiting, backups/PITR, cookie consent, Sentry +
      error boundaries, and CI gating are in place. → S5.1–S5.4
- [ ] Mobile/a11y/perf follow-ups closed; chart `$`→UZS fixed; dates locale-aware. → S5.5–S5.7
- [ ] (Parallel) legal pages finalized → native UZ/RU review done. → S5.8

_Real-money launch is a later gate: Track 2 complete + Payme/Click live + the
fund-holding legal answer + OFD/AML — see `E3-PLAN.md`._

_Sequenced from the verified 14 Jun 2026 audit. Background: `LAUNCH-READINESS.md`
(legal/business context, partly stale), `E2-PLAN.md` (migration log), `E3-PLAN.md`
(money engine), `PLAN.md` (frontend MVP, done)._
