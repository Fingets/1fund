# 1Fund Reservation MVP Launch Checklist

A checked box requires evidence. Do not mark an item complete based only on visual inspection or intention.

> **Evidence pass 2026-08-09 (release-plan Phase 6).** Each checked box cites
> its evidence: a migration, a test file, an ADR, or a dated STATUS entry.
> Unchecked boxes are either owner actions (marked _(owner)_) or genuinely
> open engineering/verification work (marked _(open)_).

## 1. Repository and secrets

- [ ] Supabase service-role key exposed in any shared archive has been rotated.
      _(owner-sequenced: rotate the DEV key right after the Vercel env switch —
      the live site still runs on it until then; production uses freshly minted
      keys that were never exposed. Runbook §9.)_
- [x] Database password exposed in any shared archive has been rotated.
      — rotated 2026-08-09 via Management API; new password verified
      (STATUS, Phase 1 entry)
- [x] Payment/webhook credentials exposed in any shared archive have been
      rotated. — none were ever present in `.env.local`; nothing to rotate
      (PR #14 post-merge review)
- [x] `.env.local`, `.git`, `.vercel`, local `.claude` state, and Supabase temp
      metadata are excluded from external archives. — `scripts/archive.mjs`
      builds from `git archive` + denylist assertion (PR #14)
- [x] `.env.example` contains no real secrets. — placeholder-value regex in
      `.gitleaks.toml` guards it; gitleaks green in CI
- [x] Secret scanning runs in CI. — `secret-scan` job: gitleaks over working
      tree + full history (`.github/workflows/ci.yml`)
- [x] Production secrets are isolated from development and staging. — separate
      Supabase projects/orgs since 2026-08-09; prod credentials only in
      gitignored `.env.prod-credentials` + Vercel (runbook §1)
- [x] Service-role utilities are server-only. — BOUNDARY-001 static scan of
      every built client chunk (`tests/e2e/route-protection.spec.ts`)

## 2. Profile privacy

- [x] Anonymous users cannot select the complete `profiles` table. — `0028`;
      `tests/database/profile-privacy.test.ts`
- [x] `public_profiles` or equivalent contains only approved public fields.
      — exact-field projection per ADR-003; same tests
- [x] Users can read their own complete profile. — same tests
- [x] Users cannot read another user's private fields. — same tests
- [x] Users cannot change role, account status, or verification state. —
      `0014` column grants; `tests/database/role-enforcement.test.ts`
- [x] Admin profile access is database-authorized. — `is_admin()` gates
      (`0031`); same tests
- [x] Automated profile privacy tests pass. — 10 files / 99 db tests green
      (Phase 2 run, 2026-08-09)

## 3. Campaign privacy and authorization

- [x] Anonymous users can read only intentionally public campaign states. —
      `0029`; `tests/database/campaign-visibility.test.ts`
- [x] Draft, submitted, rejected, and other private campaigns are protected.
      — same
- [x] Child campaign records follow parent visibility. — same
- [x] Only active founders can create campaigns. — `0031` + `create_campaign_v1`
      (`0034`); `tests/database/transactional-campaign-create.test.ts`
- [x] Only owners or authorized admins can modify campaigns. — `0031`/`0035`;
      `tests/database/transactional-campaign-update.test.ts`
- [x] Suspended founders cannot write. — `0031`; role-enforcement tests
- [x] Founder self-approval is impossible. — `enforce_campaign_status_by_owner`
      trigger; `tests/database/deadline-and-lifecycle.test.ts`
- [x] Automated campaign visibility and ownership tests pass. — db suite green

## 4. Campaign integrity

- [x] Campaign creation is transactional. — `create_campaign_v1` (`0034`,
      ADR-013); rollback tests
- [x] Campaign editing and child replacement are transactional. —
      `update_campaign_v1` (`0035`, ADR-014)
- [x] Slug creation is collision-safe. — server-side retry loop (`0034`);
      proven live with 5 same-name campaigns (ADR-013)
- [x] Campaign version/concurrency protection exists. — `updated_at` token +
      `FOR UPDATE` (ADR-014)
- [x] Stale edits produce a clear conflict. — `conflict:` taxonomy +
      `CampaignConflictError` toast; tested
- [x] The `Asia/Tashkent` deadline rule is documented and implemented once. —
      `campaign_deadline_from_date` (`0036`, ADR-015)
- [x] Expired campaigns reject open-campaign operations. — `is_campaign_open`
      (`0036`); tested + verified live against two expired DEV campaigns
- [x] Economic terms are protected after submission. — ADR-006 lock in
      `update_campaign_v1`; tested
- [x] Lifecycle transitions occur through validated functions. —
      `admin_set_campaign_status` (4-arg, `0037`) + owner trigger
- [x] Material transitions are audited. — `admin_audit_log` rows asserted in
      `tests/database/campaign-telegram.test.ts` and deadline-and-lifecycle
- [x] Transaction and lifecycle tests pass. — db suite green

## 5. Reservation integrity

- [x] Only active supporters can create reservations. — `0031`;
      `tests/database/reservation-hardening.test.ts`
- [x] Founders cannot use supporter-only reservation operations. — same
- [x] Campaign owners cannot reserve their own campaign. — same (data-anomaly
      case constructed via service role to exercise the guard)
- [x] Reservation creation validates campaign status and deadline. —
      `is_campaign_open` in `create_reservation` (`0036`)
- [x] Reward belongs to the selected campaign. — tested
- [x] Amount rules are enforced in the database. — `> 0`, sanity cap, tier
      floor (ADR-016); tested
- [x] Duplicate-active-reservation policy is implemented. — partial unique
      index + in-place upsert (ADR-016); tested
- [x] Reservation snapshots preserve relevant terms. — `0030` display
      snapshots; immutability tested
- [x] Only the owner can update or cancel a reservation. — tested (non-owner
      cancel rejected)
- [x] Cancellation preserves history. — soft-cancel; tested
- [x] Founder aggregates use active reservation interest. —
      `campaign_interest_stats`; cancelled-exclusion tested
- [x] Reservation tests pass. — db suite green

## 6. Payment shutdown

- [x] Real payment navigation is absent or disabled. — `PAYMENTS_ENABLED`
      gates every money surface (nav configs, tabs, pages)
- [x] Payment pages cannot initiate live money movement. — grants revoked at
      the database (`0032`), not just the UI flag
- [x] Direct pledge insertion is revoked. — `0032`;
      `tests/database/legacy-finance-shutdown.test.ts`
- [x] Legacy pledge RPC execution is revoked. — `create_pledge` +
      `create_xazna_invoice` execute revoked (`0032`, ADR-011)
- [x] Browser code cannot select financial statuses or transaction
      references. — direct status/txn_ref manipulation rejected; tested
- [x] Raw card number and CVV inputs are absent. — the last mock card forms
      were **deleted** (not gated) in release-plan Phase 5 (`4f4778d`)
- [x] Dormant provider endpoints fail safely when disabled/unconfigured. —
      PAY-007 e2e spec (`-3 merchant unavailable`); xazna unit tests
- [x] No UI, email, legal text, analytics, or export describes reservations as
      collected money. — Phase 6 copy audit (2026-08-09): all fee/refund terms
      sit under explicit "when payments launch" framing; the last false
      "reservations lapse" claims fixed in terms §5.2 + the create-wizard
      helper; the dormant email actions use reservation-truthful wording
- [x] Adversarial finance-shutdown tests pass. — db suite green

## 7. Storage and KYC

- [x] KYC storage is private. — `kyc-documents` bucket;
      `tests/database/storage-hardening.test.ts`
- [x] KYC upload paths enforce authenticated ownership. — owner-folder
      policies (`0021`/`0031`)
- [x] Campaign and avatar uploads enforce ownership and account status. —
      `0031`; tested
- [x] MIME type and size limits are enforced. — bucket limits + extension
      allowlists (`0033`, ADR-012)
- [x] A user cannot overwrite another user's object. — tested
- [x] Public campaign media exposure matches campaign visibility. — with the
      documented, deliberate limitation: an already-known public URL remains
      fetchable post-takedown (non-enumerable random names, no anon listing —
      proven live; ADR-012 defers private delivery to a media redesign)
- [x] KYC review access is audited where required. — `admin_review_kyc`
      appends to `admin_audit_log` + `verification_provider_events`
- [x] Storage policy tests pass. — db suite green

## 8. Server and frontend boundaries

- [x] Founder routes are protected server-side. — `requireFounder` layouts
      (ADR-017); `tests/unit/require-role.test.ts` + e2e 307 checks
- [x] Supporter routes are protected server-side. — same
- [x] Admin routes are protected server-side. — same
- [x] Suspended-account handling is implemented. — `/login?suspended=1` +
      server-side sign-out convergence (ADR-017); verified live with a real
      suspend/restore cycle
- [x] Protected UI does not flash before redirects. — raw 307 at the HTTP
      layer proven with `maxRedirects: 0` (route-protection e2e)
- [x] Service-role code is absent from client bundles. — BOUNDARY-001 chunk
      scan (e2e)
- [x] Database authorization remains the final boundary. — ADR-002 posture
      unchanged; every rule also enforced in Postgres

## 9. Critical workflows

- [x] Founder can register, create, preview, submit, and respond to
      moderation. — Step 11 (ADR-018) closed the moderation-feedback/resubmit
      gap; live-verified with real sessions
- [x] Admin can review campaign and KYC submissions. — live-verified (queues,
      decisions with reasons)
- [x] Admin actions show confirmation and outcomes. — confirm/reason modals +
      toasts + the Phase 2 error/not-found states
- [x] Supporter can browse, reserve, update, and cancel. — Phase 2 supporter
      slice (existing-reservation card, update-framed modal, history Update
      action); reserve/cancel verified live
- [x] Founder can see reservation-interest aggregates. — dashboard +
      supporters table (reservation-derived; live-verified)
- [x] All primary flows work on desktop. — verified across the Step 1–11 and
      Phase 2–4 live sessions
- [ ] All primary flows work on mobile. _(open — no systematic mobile QA has
      been performed; belongs to the Phase 7 beta QA pass)_
- [ ] No required action depends on manual database editing. _(open — one
      exception: the two pre-0037 active campaigns need their Telegram
      channels attached via `admin_set_campaign_telegram`, an admin-session
      RPC; everything else is in-product. Close by performing that one-time
      backfill from the admin UI.)_

## 10. Error handling and accessibility

- [x] Loading, empty, success, permission, validation, network, and
      server-error states are distinct. — Phase 2 error-state pass (shared
      `LoadErrorState`, admin error/not-found split, history/rewards/edit
      error states)
- [x] Supabase errors are not discarded. — every LIVE `const { data } =`
      swallow site fixed (Phases 2–3, incl. the 0028 incident line in
      get-campaign); remaining swallows are in PAYMENTS-gated dormant code,
      documented
- [ ] Unexpected errors reach monitoring. _(owner — Sentry is wired but
      DSN-less; set `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN` in prod)_
- [ ] Sensitive KYC data is excluded from telemetry. _(open — plausible by
      construction (no telemetry active), but unevidenced; verify when Sentry/
      PostHog go live)_
- [x] Critical form labels are programmatically connected. — Phase 4
      form-controls pass (`useId`/`htmlFor`); verified in SSR HTML
- [x] Field errors use accessible descriptions and invalid state. —
      `aria-describedby` + `aria-invalid` (Phase 4)
- [ ] Dialog focus behavior is correct. _(open — Modal sets role=dialog,
      focuses in, restores on close; full focus-trap/keyboard audit not
      performed)_
- [ ] Keyboard navigation works. _(open — not systematically verified)_
- [ ] Status is not expressed only by color. _(open — statuses carry text
      labels throughout, but no audit was performed)_
- [ ] Reduced-motion preferences are respected. _(open — the Lenis provider
      that honored it was removed; framer-motion animations do not check
      `prefers-reduced-motion`)_
- [ ] Unsafe URL protocols are rejected. _(open — Telegram links (INPUT-001,
      host-anchored) and video embeds are validated; founder-supplied team/
      social/website URLs are still rendered without central validation —
      review finding #20)_
- [x] Unsafe uploads are rejected. — MIME/size/extension enforcement
      (`0033`); tested

## 11. Localization and content

- [x] EN/UZ/RU critical catalogs have parity. — 1948 keys, full parity
- [x] `npm run check:messages` passes. — green in every phase + CI
- [x] Reservation terminology is consistent in all languages. — bron /
      бронь / reservation, audited through Phases 2–6 copy work
- [x] Public product numbers and fees do not contradict the no-payment MVP. —
      Phase 6 copy audit; landing stats are reservation-derived
- [ ] Privacy and KYC explanations are accurate. _(open — plausible, but no
      dedicated accuracy review of the privacy/KYC copy has been performed;
      fold into the lawyer review)_
- [ ] Legal pages have completed required review or an explicit documented
      launch decision. _(owner — lawyer review; flagged to start at Phase 1)_

## 12. Testing and CI

- [x] Typecheck passes. — green (Phase 6, 2026-08-09)
- [x] Lint passes. — green
- [x] Format check passes. — green
- [x] Translation check passes. — green
- [x] Unit tests pass. — 15 files / 162 tests
- [x] Database integration tests pass. — 10 files / 99 tests, full
      `0001`–`0037` reset (Phase 2 run; no schema change since)
- [x] Production build passes. — dummy-env + real-env builds green
- [x] Playwright critical journeys pass. — 16/16 (with the known limitation
      that authenticated journeys need the Phase 7 harness)
- [x] Secret scan passes. — green on `main` as of `650e66b` (run
      31331431965, 2026-08-10). **Correction to the 2026-08-09 evidence
      pass:** this box was checked then on the strength of the job existing,
      not a run result. It was in fact FAILING on every push from `14ab377`
      (2026-08-08) onward — gitleaks' generic-api-key rule firing on three
      `tests/database/*` fixture passwords. Verified false positives
      (throwaway users, loopback-only files); closed with a path+value-scoped
      allowlist in `.gitleaks.toml`. Nine days of red `main` is exactly the
      failure mode the advisory-CI blocker predicted.
- [ ] Dependency scan has no unaccepted critical issue. _(open — Dependabot
      is on but non-blocking; no triage record exists. Note: 5 open Dependabot
      PRs currently fail CI for the same allowlist reason and should be
      re-run now that `main` is green.)_
- [x] `main` is protected by required checks. — applied 2026-08-10 via the
      REST API now that GitHub Pro is active (the call that previously
      answered 403): `ci`, `secret-scan`, and `e2e-smoke` are required,
      force-pushes and branch deletion are blocked, conversation resolution
      required. **Caveat, deliberate:** `enforce_admins: false`, so the repo
      owner can still push directly to `main` — the gate binds pull requests
      and any future collaborator, not the solo owner. Flip to strict with
      `gh api -X PUT repos/<owner>/<repo>/branches/main/protection/enforce_admins`
      (cost: every change, including docs, then needs a PR + green CI).

## 13. Environments and operations

- [ ] Development, staging, and production are isolated. _(partial — dev and
      production are separate Supabase projects/orgs since 2026-08-09;
      **no staging exists**)_
- [ ] Staging closely represents production. _(open — no staging)_
- [ ] Email confirmation and SMTP are configured. _(owner — confirm-email is
      ON on prod (verified); SMTP is still Supabase built-in, which
      rate-limits after ~2–4 messages/hour. Configure Resend per runbook §3.)_
- [x] Auth redirect allowlist is correct. — prod Site URL + per-project
      allowlist applied via Management API and `generate_link`-verified
      2026-08-09 (runbook §3)
- [ ] CAPTCHA/rate limits are configured where required. _(owner — Turnstile
      is wired app-side, dormant until the site+secret keys are set)_
- [ ] Admin MFA is mandatory in production. _(owner — set
      `NEXT_PUBLIC_ADMIN_MFA_REQUIRED=true` on Vercel prod; DB-side AAL2
      enforcement (`0031`) is already live)_
- [ ] Monitoring release/environment tags are correct. _(owner — after Sentry
      DSN exists)_
- [x] Database backups are configured. — prod org upgraded to Pro 2026-08-09;
      `walg_enabled: true` with two COMPLETED daily physical backups verified
      via the Management API (runbook §4)
- [ ] Storage backup strategy is documented. _(open — runbook §4 now records
      that DB backups exclude storage objects (dashboard-confirmed); the
      object-sync procedure itself still needs defining)_
- [x] A restore has been executed successfully. — 2026-08-09: the 09 Aug
      03:19 UTC backup was restored in place on prod (zero users, safe
      window); a post-backup marker table was provably erased, migrations/
      settings/buckets survived intact, and the 6-check anon boundary suite
      passed 6/6 afterwards. Full procedure + evidence in runbook §4.
- [ ] Deployment rollback has been tested or rehearsed. _(open)_
- [ ] Incident, compromised-account, unsafe-campaign, failed-migration, and
      credential-exposure runbooks exist. _(partial — credential exposure
      (runbook §9) and migration ordering (§2) exist; incident/compromised-
      account/unsafe-campaign runbooks do not)_

## 14. Private beta

- [ ] Controlled founder cohort completed onboarding. _(Phase 7)_
- [ ] Controlled supporter cohort completed reservations. _(Phase 7)_
- [ ] Operators completed moderation and support exercises. _(Phase 7)_
- [ ] Direct API/RLS tests found no bypass. _(Phase 7 — the automated db suite
      is green; the beta-time manual probing pass remains)_
- [ ] Users understood that no payment was collected. _(Phase 7)_
- [ ] Beta errors and support requests were reviewed. _(Phase 7)_
- [ ] All P0 issues are closed. _(Phase 7)_
- [ ] All P1 issues are closed. _(Phase 7)_
- [ ] Accepted P2/P3 issues are documented. _(Phase 7)_

## 15. Final approval

- [ ] Engineering owner sign-off.
- [ ] Product owner sign-off.
- [ ] Operations owner sign-off.
- [ ] Security review sign-off.
- [ ] Launch date and rollback owner recorded.
- [ ] `STATUS.md` identifies the release commit and migration state.
