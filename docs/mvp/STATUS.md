# 1Fund MVP Implementation Status

This file is the handoff point between Claude Code/Codex sessions. Update it in every completed implementation PR.

## Landing headings, email delivery, admin profile — 25 September 2026

- Branch `claude/landing-admin-profile-fixes`, based on production main
  `a3d768e`, in the isolated `D:/work/projects/1fund-fixes` worktree. The
  stale Supabase-era root checkout was not touched. No migration.
- Landing section headings: label on the left, description right-aligned at
  the right edge from 640px; stacked on phones. The label no longer wraps
  under its dot when the heading is long.
- Email (owner report: “mail not working fully”). Four defects fixed:
  - Operational mail read only `RESEND_FROM`, which production never set, so
    campaign approval/rejection notices were logged no-ops (seen in production
    logs at 05:54 UTC today). It now falls back to `EMAIL_FROM`.
  - An expired/invalid confirmation link redirected to
    `/login?confirmed=1&error=…`, and the login page said “Email confirmed”.
    Any `error` now wins.
  - A missed or expired signup email had no recovery path. Signing in with
    the correct password now mails a fresh link (`sendOnSignIn`) and says so.
  - Auth mail was English plain text with a bare link. It is now UZ/RU/EN HTML
    with a text alternative and a stated one-hour expiry; provider failures log
    the Resend status without the token link or recipient.
- Admin: Settings moved into a new `/admin/profile` (identity card, account
  details, language, platform settings); `/admin/settings` redirects there; the
  header chip links to it. The duplicate sidebar collapse button was removed —
  the header toggle collapses the sidebar, as in the founder shell.
- Local verification: typecheck, ESLint, Prettier, 2,075 message keys in
  EN/UZ/RU, 259 unit tests (11 new), the disposable PostgreSQL/Better Auth
  suite (including resend-on-sign-in and no resend on a wrong password),
  production build, and 26 browser smoke tests (new right-alignment checks in
  EN/UZ/RU at 640–1366px) all pass. The admin profile and sidebar were checked
  in screenshots of the real components with sample data at 390/1024/1440px
  (temporary fixture, removed). Not verified: a live admin session against
  production, and real inbox delivery of the new HTML mail.

## Identity verification paused — 25 September 2026

- The owner’s latest decision supersedes the manual KYC rollout below until
  Uzbekistan storage and operating policy are agreed. Existing review code and
  private records are preserved; no users are marked verified as a workaround.
- Founder/supporter verification tabs and profile cards, admin queue/navigation,
  metrics/user columns, badges, KYC notifications and public verification claims
  are hidden. EN/UZ/RU copy describes actual campaign moderation.
- `/admin/kyc` and KYC HTTP APIs are unavailable. Migration 0046 blocks KYC
  submissions/decisions and direct document intake, while allowing approval,
  reinstatement and checkout for unverified active founders. Email confirmation,
  admin MFA, other role/lifecycle checks and bank settlement remain enforced.
- The release requires migrations through **0046** before the paused UI is
  deployed. No live database migration or deployment has been performed by this
  change. [KYC operations](../KYC-OPERATIONS.md) explains deliberate reactivation.
- Local verification passes: 248 unit tests (including rendered settings and
  moderation controls), disposable PostgreSQL security/dormant KYC/paused intake
  and eligibility/payment/migration checks, production build with TypeScript,
  ESLint, Prettier, 2,058 message keys in EN/UZ/RU and `git diff --check`.
  Hosted browser smoke checks are added for hidden public claims and closed APIs;
  their result is tracked on the PR. No local preview server was started.

## Complete manual KYC workflow — 25 September 2026

- Branch `codex/complete-manual-kyc`, based on current main `40031f5`, in
  the isolated `founder-supporter-admin-kyc` worktree. The stale Supabase working
  copy and unrelated changes were preserved.
- Founder legal/company details, versioned consent, selected private evidence,
  fixed submissions, status/history, rejection corrections and new submissions.
  Supporter verification uses the real Better Auth email-confirmation state.
- Admins open the exact submission, attest ID/name/live-person checks plus company
  authority when applicable, choose live video/in-person review, then approve or
  request changes. Revocation preserves history and blocks new campaign approval.
  Address/accreditation are never automatically marked verified.
- Migration `database/0045_manual_kyc_submissions.sql` enforces the workflow in
  PostgreSQL, including active-founder/MFA boundaries and stale-review rejection.
  Old broad RPCs are retired; legacy pending requests need resubmission.
  Existing real Xazna payment behavior is preserved.
- `/api/kyc` uses the existing authenticated Neon transaction and is allowed on
  the dedicated admin host. Private reads/errors use no-store. In-app KYC
  notifications link directly to founder verification settings.
- All new copy is provided in EN/UZ/RU. Database types were regenerated from
  migrations. See [KYC operations](../KYC-OPERATIONS.md) for review, migration,
  retention planning and release procedures.
- Final local checks: 237 unit tests; complete disposable PostgreSQL security,
  payment, KYC and migration checks; production build; typecheck; ESLint;
  Prettier; all 2,058 EN/UZ/RU message keys; and `git diff --check` pass.
- No live migration/deployment was performed. Private UZ storage and an approved
  retention/privacy policy remain prerequisites for real document collection;
  the owner confirmed no approved policy. Retention reporting is read-only,
  configurable and has no default period or deletion behavior.
- Browser verification remains unconfirmed: automatic approval review rejected
  the local preview-server launch as “blocked by policy.” The temporary preview
  route was removed. Deployed Neon/private-provider acceptance remains required.

## Admin usability and verification feedback — 25 September 2026

- Branch `codex/admin-production-fixes`, based on current production `e70c690`.
  The owner explicitly requested production deployment. Changes from the older
  working copy were ported onto the current Neon backend and responsive shell.
- Campaign approval/reinstatement explains the founder-verification prerequisite
  before asking for Telegram details. Table activation opens the complete detail
  flow. Existing database verification and moderation rules remain enforced.
- Campaign tables show fewer columns on narrow screens. Admin row actions use
  explicit icons in every locale. Sidebar scrolling is themed, expansion has a
  labelled control, and language selection lives in Settings.
- Private-document validation accepts valid files with missing browser MIME
  metadata, rejects empty files, and distinguishes session, permission, storage,
  network and completion errors. The current signed direct-to-Uzbekistan upload
  and server attestation flow is preserved. No migration or authorization change.
- Production `/api/storage/kyc` returned 503 with "Identity uploads are not
  available yet" on 25 September. This identifies missing private UZ storage
  configuration, consistent with the backend-replacement decision. Error feedback
  improves in this release; working live uploads still require that provider.
- Local checks: 229 unit tests, typecheck and all 1,977 locale keys pass.
  Browser checks with the current components pass at 320/390/768/1024/1440px
  in EN/UZ/RU, including sidebar expansion, verification-before-approval,
  distinct action icons and menu bounds. No page errors or horizontal overflow
  were observed. The temporary component fixture was removed before release.
- Required CI and the production deployment are tracked in PR #34.

## SEO technical quick wins — 24 September 2026

- Branch `feat/seo-technical-quick-wins`; decision recorded in DECISIONS.md
  ("Canonical domain and an honest crawl surface"). No migration.
- Canonical domain `https://1fund.uz`: per-page canonical tags; production
  `*.vercel.app` aliases 308 to the apex (GET/HEAD; never `/api`, `/auth`,
  the admin host or non-production). Unknown/non-public campaign slugs return
  a real 404. Sitemap dates campaigns by `updated_at` and drops login and
  register; login and forgot-password are `noindex, follow`. Search-engine
  verification tags come from `GOOGLE_SITE_VERIFICATION`,
  `YANDEX_VERIFICATION` and `BING_SITE_VERIFICATION`.
- Owner actions (runbook §10): make `1fund.uz` the primary Vercel domain with
  `www` 308 to it — it currently answers `307 → www` — then verify the site
  in Google, Yandex and Bing and submit the sitemap.
- Local verification is listed in the pull request; CI and the post-deploy
  production check are the release gates.

## Project save identity fix — 24 September 2026

- Project create/edit uses `/api/campaigns` and the existing authenticated upload
  transaction. Native JWT initialization runs before identity binding, followed
  by the authenticated database role and existing guarded campaign RPCs.
- Same-origin checks, verified sessions, active-user checks, founder ownership,
  moderation gates, validation and stale-edit protection remain enforced.
  Updates preserve PostgreSQL timestamp precision. No automatic write retries,
  new database grants, migration or provider-owned function changes.
- This addresses the project-save path identified in PR #31. Other direct Data
  API paths can still encounter the provider cold-initialization issue; the
  diagnostic now explicitly reproduces first use inside a guarded function.
- Focused route/identity/service tests pass. Against real staging Neon, the
  new route passed first-save creation, gallery persistence, two consecutive
  timestamp-safe edits, stale-edit rejection, ignored forged owner IDs, and
  anonymous/cross-origin/supporter/suspended-account denial. CI and deployed
  upload-to-save verification remain release gates.

## Responsive layouts and image uploads — 24 September 2026, PR #31

- Text controls now use border-only focus, enclosing attached password buttons.
  Standalone buttons, links, checkboxes and radios retain keyboard indicators.
- Landing section labels and headings share a row from 640px; phone layouts
  stack them in reading order. Corrected About column overflow, long animated
  words, card/footer sizing, tablet dashboard navigation, profile banners and
  the six-step project form.
- The CSP now permits the Blob SDK upload endpoint at `https://vercel.com/api/blob/`.
  The public Blob CDN origin alone did not allow browser uploads.
- Founder and supporter project lists, founder detail and featured campaign
  cards use the uploaded gallery, with the first image as cover and a legacy
  thumbnail fallback. No database migration or old-backend change.
- Evidence: 192 unit tests; production build, types, lint, formatting, catalogs
  and disposable database checks in CI. Browser checks cover 320/375/640/768/1024/1366px
  in EN/UZ/RU, grouped keyboard focus and direct PUT under CSP. CI retains
  responsive screenshots. Real staging verifies scoped upload tokens, two
  Blob callbacks, create/edit RPC persistence, authenticated gallery reload
  and test-artifact cleanup. All 21 browser checks pass (run 36004721883).
  Desktop browser control was unavailable during this run, so manual file-picker
  verification must not be claimed.
- Remaining blocker: a fresh Neon connection can discard `request.jwt.claims`
  when `pg_session_jwt` first loads. Reproduced twice with fresh connections;
  initializing the extension before binding claims succeeds on both controls.
  Real Data API requests also intermittently return `is_founder=false` or
  `forbidden: not authenticated` on the first call. This can still interrupt
  project saving after upload. The UI/CSP/cover fixes do not resolve this
  provider issue. See [the reproduction and requested fix](../NEON-FIRST-REQUEST.md).
  No retry, RLS bypass or provider-owned function replacement was added.

## Production cutover — 24 September 2026

The owner explicitly authorized switching the live link, then selected **start
fresh on Neon and preserve the old backend**. This supersedes the private-only
release restriction recorded below. The old Supabase hostname does not resolve;
no old accounts, projects or media were imported or deleted.

- `https://www.1fund.uz` now serves the Neon/Better Auth/Vercel Blob application.
  Production uses `1fund-neon-live` (`weathered-sunset-57981861`), with all 44
  migrations, separate production credentials and checkout enabled. Staging is
  unchanged. No paid plan was purchased.
- Initial production release: application source `d0df104`, deployment
  `dpl_DjPsgAiofteLvfHk3qQWuGVfUzMo`. Built with production configuration using
  `--prod --skip-domain`, checked, then promoted to the live domain.
- The public landing, login, registration, catalogue and terms routes return 200. The live signing key matches production, and a live 60-second anonymous
  token reads the production Neon API. Private profiles return 403. A nonexistent
  sign-in returns 401 and its rate-limit record appears in the production Neon
  database, proving the deployed auth database connection. No test account was
  created. Protected supporter history redirects to login.
- The unconfigured bank callback returns HTTP 503 / merchant unavailable; no
  fake confirmation or real charge was generated. Bank setup, MyID/private UZ
  storage and full authenticated vendor acceptance journeys remain unfinished.
- GitHub CI, browser smoke and secret scanning pass for `d0df104` (run
  35990632454). `.vercelignore` now excludes every local `.env*` file except the
  example contract. The cancelled preparation upload was removed; the successful
  deployment manifest contains no local secret files.
- Prior deployment `dpl_ExjLG4ZPQLvFVAMeZfULqQwCypea` is preserved. It depends on
  the unreachable old backend, so it is not a currently healthy rollback target.
  Any rollback after new Neon writes requires data reconciliation.

## Payment update — 24 September 2026

- Work continues in the existing Neon migration worktree and draft PR #28.
- Real Xazna checkout is enabled by default and in Vercel Preview. Missing bank
  configuration and failed requests produce errors, never fake confirmations.
- Database/0041–0044 applied to staging and prepared future-production Neon:
  44 migrations on each. Real API reads verify paid totals, payment-history
  joins, private-group denial and existing profile/auth boundaries.
- Confirmed payment exposes the private Telegram invite and creates an in-app
  notification. Reservations do not grant access. Refunds are manual bank work.
- Paid history/rewards use actual records. Old sample histories and elapsed-time
  payout estimates are removed. Public campaign totals count confirmed money.
- Public API signatures are unchanged; generated types were not hand-edited.
- Verification: 184 unit tests, disposable PostgreSQL payment checks and
  15 existing backend security groups, idempotent migration/import tests,
  typecheck, lint, formatting, all 1,973 locale keys, and production build passed.
  GitHub CI, browser smoke and secret scanning pass for application head 46e5ffa
  (run 35988809679). Its Vercel Preview deployment is READY. The deployed landing
  page exposes the updated Xazna/manual-refund information. Authenticated bank
  acceptance testing remains pending; browser smoke uses a disposable build.
- Bank credentials are absent. No real bank charge or refund was performed.
  See docs/BANK-SETUP.md. Live-domain cutover remains separate.

## Backend replacement and test release — 24 September 2026

The owner chose a **private test release**, declining a Vercel Pro upgrade for
now. Keep draft PR #28 on codex/vercel-backend-migration; do not merge, switch
live domains, buy a plan, or delete source resources. The live site remains on
the previous Supabase deployment. The owner subsequently requested real checkout; see the payment update above.

Runtime code replaces Supabase with Neon, Better Auth and Vercel Blob. The 37
historical migrations are unchanged; new migrations are database/0038–0040.
Private manual identity uploads require a verified Uzbekistan S3 provider and
fail closed without one. The owner has a **MyID contract but no technical access**;
MYID_ENABLED remains false. See docs/MYID-SETUP.md for the sandbox-access request
and proposed provider-hosted capture flow. No private identity data was moved.

### Cloud state

- Preview: 1fund-neon-staging (dawn-resonance-59728551), Frankfurt, all 40
  migrations applied and Data API schema refreshed. The exact preview origin,
  separate JWKS and audience 1fund-data are configured; only public is exposed
  and automatic broad schema grants are disabled.
- Original production preparation: 1fund-neon-production
  (holy-haze-13789543), 39 migrations, no imported accounts. Data API activation
  returns 412 for the existing authenticated role, including with the documented
  skip_auth_schema option. Its unused production-cutover branch is also preserved.
- Future production: new Free 1fund-neon-live (weathered-sunset-57981861),
  Frankfurt, created **without a Vercel environment connection**. Data API was
  enabled first, then all 40 migrations applied and the schema refreshed. Do not
  point the live site here until launch is separately resumed and verified.
- Real Data API checks pass on staging and future production: public campaigns
  return 200; anonymous private profiles return 403; identity schema is hidden;
  wrong audience and forged signatures are rejected. This is read-only API
  evidence, not a completed application/role-flow or source-data migration.
- Separate staging/production Blob stores and signing/auth secrets remain
  configured. Temporary broad Neon OAuth was revoked and its local credential
  removed. Retained API keys are project-scoped; secrets stay ignored locally.
- Resend auth.1fund.uz is Verified. Both environments use
  1Fund <no-reply@auth.1fund.uz>. The owner-approved delivery check was delivered
  at 08:15 UTC on 24 September. Deployed signup/reset delivery remains untested.

### Interface and routing

Login, registration, recovery/reset and MFA use one responsive authentication
layout, with consistent 8px control corners, 48px primary controls, visible focus,
password-manager autocomplete, role descriptions and inline validation. Shared
inputs, selects, textareas and action buttons use the same control tokens.
Landing CTAs follow the same system; the fake newsletter success, placeholder
social links and inactive video/about controls are removed in favor of real links.
UZ, RU and EN catalogs are maintained together. Native translation review remains
pending. See docs/AUTH-DESIGN-REVIEW.md for the design rationale and visual checks.

A shared Preview public/admin origin previously redirected registration into the
admin area. The proxy now treats matching hosts as a shared origin while keeping
separate-admin-host isolation; two regression tests cover both configurations.

### Verification and remaining gates

165 unit tests and 15 disposable PostgreSQL security groups pass, along with
idempotent migration replay and exact 20-table legacy import/seed checks. All
40 migrations also applied to the real staging and fresh future-production
resources. Typecheck, production build against real staging reads, lint,
formatting, all 1,963 locale keys, and all 16 production-build browser smoke tests
pass. The smoke run used installed Chrome because the Playwright headless binary
is absent locally. GitHub CI, browser smoke and secret scanning all pass for
0073e26 (run 35980112911). Its Vercel Preview deployment is READY; login,
registration and the empty campaign catalogue render in the browser with no
console errors observed. The deployed session endpoint returns 200. A token
issued by the deployed app has the expected anon role, 60-second lifetime and
1fund-data audience, and successfully reads the real staging Data API (200).
The follow-up footer correction makes section links work from the catalogue too.

Before a live cutover: confirm commercial hosting eligibility; implement and
verify MyID or qualified Uzbekistan storage; complete deployed signup/reset and
role workflows, Blob callbacks, source backup/import reconciliation and restore
drill; build independently with production credentials and check that deployment
before assigning live domains. Preserve the old backend for rollback.

The older program/environment entries below describe the pre-migration state.

## Program state

- Current program: Reservation MVP hardening
- Current phase: Phase 5 (Critical frontend workflows) **complete** — the
  founder (Step 11), supporter, and administrator slices are all done as of
  2026-08-09. Delivery now follows the 7-phase release plan agreed 2026-08-09
  (see the release-plan memory / conversation record): its Phase 1
  (environment split), Phase 2 (product gaps), Phase 3 (public discovery),
  Phase 4 (conversion polish), Phase 5 (cleanup + performance diet), and
  Phase 6's engineering slice (finance-copy audit + checklist evidence
  pass) are done. What remains before Phase 7 (content + private beta +
  launch) is almost entirely the OWNER env contract — see the checklist's
  _(owner)_ items and Blockers.
- Current review date: 2026-08-09
- Latest existing migration observed: `0037_campaign_telegram_channel.sql` (applied to the linked project 2026-08-08; schema lint clean, generated types confirmed drift-free)
- Payment posture: Disabled for MVP; legacy pledge/Xazna-invoice write paths revoked at the database boundary, not just the UI flag
- Repository state: sanitized; verification baseline green; profile, campaign visibility, role/status/ownership, legacy-finance, Storage, campaign create/edit/deadline, reservation-lifecycle, and server-side route-protection boundaries hardened
- Environment state: **dev and production are separate Supabase projects as of
  2026-08-09** (release-plan Phase 1). Older entries below that say "the linked
  project _is_ production" describe the world before that date.

## Latest completed work — GitHub Pro, enforced CI, and 9 days of red `main` (2026-08-10)

- Commit: `650e66b` (`.gitleaks.toml` only) + branch protection applied via the
  REST API (no code)
- The owner bought GitHub Pro, so the branch-protection API stopped answering
  `403`. Before enabling the gate I checked what the gate would actually be
  enforcing — and found `main` had been **red since `14ab377` (2026-08-08)**:
  15 consecutive failing runs, unnoticed, because CI was advisory.
- Cause: `secret-scan`. gitleaks' `generic-api-key` rule fired on three of the
  ten `const PASSWORD = "<TestName>123"` constants in `tests/database/*.test.ts`
  (`CampaignVisibility123`, `CampaignTelegram123`, `ReservationHardening123`).
  Verified false positives — throwaway users in the disposable local stack, and
  each of those files refuses to run against a non-loopback host. `ci` and
  `e2e-smoke` were green throughout.
- Fix: a path **and** value-scoped allowlist (`^tests/database/.*\.test\.ts$`
  AND `^[A-Za-z]+123$`), following the same `condition = "AND"` discipline the
  PR #14 post-merge review established — a real credential pasted into a test
  file is still a finding. First green `main` run since 2026-08-01:
  31331431965 (all three jobs).
- Protection then applied to `main`: `ci` + `secret-scan` + `e2e-smoke`
  required, force-push and deletion blocked, conversation resolution required,
  `strict: false` (no forced rebases), **`enforce_admins: false`** so the solo
  owner keeps direct-push and hotfix access. Verified by API read-back.
- **Correction to the 2026-08-09 evidence pass:** its "Secret scan passes" box
  was checked because the job existed, not because a run was green. Both that
  box and this entry now cite the run id. The lesson is the one this program
  keeps re-learning — an unexecuted check is not evidence.
- Five open Dependabot PRs failed for the same allowlist reason and should be
  re-run now that `main` is green.

## Previous operations work — Supabase Pro + production restore drill (2026-08-09 UTC, no PR)

The owner upgraded org `1fund-production` to **Pro**, closing two Phase 1
leftovers in one session:

- **Daily backups confirmed active on prod** (`oltqccakedllyiqvwilm`):
  `walg_enabled: true`, two COMPLETED physical backups (08 Aug 17:46 and
  09 Aug 03:19 UTC), PITR deliberately off (paid add-on, not needed for MVP).
- **Restore drill executed against production itself** — the safe window:
  zero users, no traffic (Vercel still points at dev). Marker-table method:
  pre-state captured (37 migrations / `0037`, 2 settings, 4 buckets, 0
  users), a `public._restore_drill_marker` table created 15 h after the
  backup point, then the 09 Aug 03:19 backup restored via the dashboard
  (the v1 API restore endpoints answer `400 unavailable` — dashboard-only).
  `RESTORING` → `ACTIVE_HEALTHY` in ~3 minutes. Post-verify: marker **gone**
  (rewind proven), schema state identical to pre-state, 6/6 anon boundary
  checks pass, GoTrue config (Site URL + allowlist + confirm-email ON)
  unaffected. Full procedure + evidence: runbook §4 (rewritten to the real
  posture); checklist §13 items "Database backups are configured" and
  "A restore has been executed successfully" now checked with citations.
- Learned constraint recorded in runbook §4: **database backups exclude
  Storage objects** (dashboard warns explicitly) — the object-sync strategy
  remains an _(open)_ checklist item.

## Latest completed PR — launch-readiness engineering slice (release-plan Phase 6)

- PR/branch: `codex/phase-6-launch-copy` (2 commits)
- Commits: `35b042a` (finance-copy audit), `873a163` (checklist evidence
  pass + e2e port override)
- Date: 2026-08-09
- Summary: The engineering share of Phase 6; the remainder of the phase is
  the owner env contract (see Blockers/Next task).
  - **Step-4 finance-copy audit closed (PAY-005).** Full sweep of FAQ,
    How It Works, catalogue, legal pages, and all three message catalogs.
    Finding: earlier passes had already future-framed almost everything —
    fee/refund terms (7% creator fee, 2% processing, all-or-nothing
    refunds) all sit under explicit "when payments launch" wording,
    preserved verbatim for lawyer review. Exactly two FALSE mechanism
    claims survived, the same one ADR-016 removed from the FAQ: terms
    §5.2 and the create-wizard deadline helper both said reservations
    "simply lapse" at a missed deadline (no lapse mechanism exists). Both
    now state nothing happens automatically, no money was collected, and
    supporters can keep or cancel any time (EN/UZ/RU). Dormant
    PAYMENTS-gated strings deliberately untouched. CLAUDE.md's
    stale-finance-copy gotcha updated to the audited state.
  - **Launch checklist evidence pass**: `06-launch-checklist.md` now
    carries per-item evidence citations — 75/104 items checked against
    migrations/tests/ADRs/STATUS; every unchecked item is labelled
    _(owner)_ with its exact pending action or _(open)_ with the missing
    verification. The open engineering items it surfaced: mobile QA,
    dialog-focus/keyboard/reduced-motion/color audits, central URL
    validation for founder-supplied links (review #20), storage-backup
    note, rollback rehearsal, incident runbooks, staging.
  - **E2E harness fix**: `PW_PORT` override in `playwright.config.ts` —
    `reuseExistingServer` tested a FOREIGN app today (another session's
    server on port 3000 answering `307 /ru/login`) and failed 15/16
    specs; against this app on an override port the same suite is 16/16.
    CI defaults unchanged.

### Verification — Phase 6 (2026-08-09)

- Typecheck / Format check: Pass; Message check: Pass (1948 keys, parity)
- E2E: 16/16 via `PW_PORT=3200` against a fresh dummy-env build (the
  initial 15/16-failed run is documented above — foreign server, not a
  regression; reproduced, diagnosed via direct curl of both servers, and
  fixed in the config)
- The copy changes are text-only; the FAQ spec (which guards the ADR-016
  wording) passes

## Previous PR — cleanup + performance diet (release-plan Phase 5)

- PR/branch: `codex/phase-5-cleanup-perf` (4 scoped commits)
- Commits: `4f4778d` (dead payment UI), `546fe9e` (docs/README/package),
  `59e616b` (bundle diet), `4d36089` (seed-relative deadlines)
- Date: 2026-08-09
- Summary: No migration; deletions, docs, and packaging.
  - **Mock payment UI deleted, not gated** (PAY-006 / scope §8): both
    `payment-methods-section.tsx` files — the supporter one collected raw
    card number + CVV into React state — are gone (913 lines); the payment
    tabs keep their dormant history sections; real payment UI returns as
    hosted/tokenized provider components in the payment phase. Also removed
    the never-imported `coming-soon.tsx` and the empty `contexts/` dir.
  - **Docs graveyard archived**: eight historical roadmaps moved to
    `docs/archive/` with an index of what superseded each; the root README
    now describes the product (stack, quick start, commands, doc map,
    environments) instead of the agent execution pack, keeping Repository
    hygiene verbatim; `package.json` renamed `admin` → `1fund-web`;
    CLAUDE.md references updated.
  - **Bundle diet**: `recharts` had ZERO importers (the CLAUDE.md "both
    chart libs" note was stale) — removed; Lenis + GSAP served only the
    landing smooth-scroll provider — removed with it (native
    scrollIntoView + framer-motion remain); the RU message catalog
    (~1/3 of the ~545KB raw catalog JSON) is code-split into
    `messages/ru-catalog.ts`, dynamically imported by LocaleProvider only
    when the stored locale is Russian (module-level cache; the default
    catalog shows during the one chunk fetch — same accepted tradeoff as
    stored-locale hydration). EN stays eager as the fallback-merge base.
  - **Seed-relative deadlines**: `scripts/seed.mjs` now assigns
    per-campaign offsets from the seed moment (4 open at +14/+30/+45/+60
    days, 3 closed) in canonical 0036 form — the demo dataset stops
    decaying. **Deliberately not executed against dev**: a reseed would
    wipe the curated demo state (hand-moved deadlines, the two real
    reservations); applies on the next intentional reseed.

### Verification — Phase 5 (2026-08-09)

- Typecheck / Lint / Format check: Pass
- Message check: Pass — 1948 EN keys, uz/ru parity (the parity checker reads
  the JSON fragments from disk, so the RU code-split does not affect it)
- Unit tests: Pass — 15 files, 162 tests
- Build: Pass with dummy CI env (`node --check` on the seed script;
  the seed itself intentionally not run — see above)
- E2E: 16/16
- Live against dev: switching to RU renders the full Russian UI
  (`lang="ru"`, lazy chunk loaded and applied); landing scrolls natively
  with no console errors after the Lenis/GSAP removal
- Not verified: real bundle-size numbers before/after (no bundle-analyzer
  baseline was recorded pre-change; the wins are structural — three
  dependencies gone and one locale catalog out of the eager graph)

## Previous PR — conversion polish, accessibility, email (release-plan Phase 4)

- PR/branch: `codex/phase-4-conversion-polish` (6 scoped commits)
- Commits: `221e127` (form a11y), `7a40eac` (reserve modal), `46cf41b` +
  `81faa6d` (locale dates + chart labels, then the Uzbek-ICU fix), `6a50cf2`
  (Cyrillic font), `998d26b` (operational emails)
- Date: 2026-08-09
- Summary: No migration; frontend + two server actions.
  - **Shared form controls are accessible** (open since the July review):
    Input/Select/Textarea generate stable useId ids, labels use htmlFor, and
    error/helper text is exposed via aria-describedby with
    aria-invalid/aria-required — one file covers register/login/KYC/
    campaign-create/settings forms. Verified in server-rendered HTML.
  - **Reserve modal semantics**: label association, `inputMode="numeric"`,
    aria-invalid on validation messages, and the review step now shows the
    selected reward's name + estimated delivery (the terms RES-004
    snapshots).
  - **Dates follow the UI locale** across 13 live component/hook sites and
    every live consumer of the shared date utils. **Load-bearing discovery:**
    browser ICU is unreliable for `uz` — an embedded Chromium claimed `uz`
    support while formatting with CLDR-root patterns ("2026 M08 8"), so
    Uzbek dates are hand-rolled from uz-Latn month tables in the pure
    `utils/date-locale.ts` (MONTHS_EN precedent); RU/EN use Intl.
    `hooks/use-date-format.ts` exposes memoized named formatters; no raw
    Intl-tag escape hatch survives. Verified live: UZ "8-avg, 2026", RU
    "8 авг. 2026 г.". CSV export and dormant payment surfaces deliberately
    stay locale-independent EN.
  - **Chart.js money labels stop rendering dollars**: default tooltip uses
    `formatCurrency`, axis ticks the new `formatCurrencyCompact`
    ("15 mln soʻm" / "600 ming soʻm").
  - **Cyrillic font coverage**: Geist ships no Cyrillic, so Inter's cyrillic
    subset joins the stack — RU text stops falling back to system fonts
    (verified: computed stack `Geist, Inter, …` and Cyrillic rendering).
  - **Operational emails wired end-to-end but dormant**: two server actions
    over the existing Resend boundary (logged no-op until `RESEND_*` env
    exists — Phase 6 turns them on with env only). Reservation confirmation
    goes to the caller's own session email; the moderation notice re-reads
    the campaign under the acting admin's session and resolves the founder's
    address via the `is_admin()`-gated `admin_user_emails` RPC. Bilingual
    UZ+EN, reservation-truthful copy (PAY-005), fire-and-forget.

### Verification — Phase 4 (2026-08-09)

- Typecheck / Lint / Format check: Pass
- Message check: Pass — 1948 EN keys, uz/ru parity (2 new keys)
- Unit tests: Pass — 15 files, 162 tests (6 new in
  `tests/unit/date-locale.test.ts`, including a guard that no locale ever
  emits the CLDR-root "M08" fallback pattern)
- Build: Pass with dummy CI env
- E2E: 16/16
- Live against dev (real supporter session): form-control label↔input
  association present in SSR HTML; history dates render "8-avg, 2026" (UZ)
  and "8 авг. 2026 г." (RU); font stack carries Inter after Geist. The
  first date pass was CAUGHT WRONG by this live check (the "2026 M08 8"
  ICU fallback) and fixed in `81faa6d` — the check did real work.
- Not verified live: actual email delivery (no RESEND\_\* configured — the
  no-op path logs and returns; delivery verification belongs to Phase 6
  when the key exists) and the reserve modal's rendered appearance (the
  Browser pane again stopped compositing frames — same environment
  artifact as prior sessions; semantics verified in code + typecheck).

## Previous PR — public discovery (release-plan Phase 3)

- PR/branch: `codex/phase-3-public-discovery` (4 scoped commits)
- Commits: `f0cd49e` (catalogue + links), `02254c1` (OG images + incident-line
  fix), `d7c43e2` (ISR + revalidation, ADR-020), `002fd15` (UZ metadata)
- Date: 2026-08-09
- Summary: The anonymous discovery funnel now exists, share links carry
  campaign imagery, and the public surfaces are cached without giving up
  immediate takedowns. No migration; frontend + one server action.
  - **Public catalogue `/campaigns`** (scope addition per `02-mvp-scope.md`
    §10, recorded in ADR-020): server-fetched with the cookie-less anon
    client, public lifecycle states only, client-side category filter,
    open-campaigns-first ordering, reserved-interest labelling, real `<Link>`
    cards. Navbar "Campaigns" points at it; landing spotlight/featured cards
    swapped `router.push` onClick for real links; sitemap includes it.
  - **Per-campaign OG images**: `/campaigns/[slug]` share cards use the
    campaign's first gallery image (thumbnail, then generic fallback).
    `get-campaign.ts` also stops discarding read errors — the exact line that
    turned 0028's `42501` into the production-wide soft-404; failed reads
    throw, "not found" is reserved for a successful empty match.
  - **ISR + on-demand revalidation (ADR-020)**: landing/catalogue/detail at
    `revalidate = 300` (detail is SSG via `generateStaticParams`), sitemap at 3600. Every successful admin moderation write (status transitions, update
    takedowns, testimonial curation) fires the admin-verified
    `revalidatePublicCampaignSurfaces()` server action, so takedowns still
    disappear on the next request. Public reads throw on failure — under ISR
    a failing revalidation keeps serving the last good page. Dummy-env CI
    builds keep working through the shared `hasUsableSupabaseEnv()` guard.
  - **Uzbek default metadata**: site title/description/keywords now match
    `<html lang="uz">` (what crawlers actually index); per-locale metadata
    stays deferred until a cookie/segment locale exists.

### Verification — Phase 3 (2026-08-09)

- Typecheck / Lint / Format check / Message check: Pass (1946 EN keys, uz/ru
  parity — one new fragment `campaignsCatalogue`)
- Unit tests (`npm test`): Pass — 14 files, 156 tests
- Build: Pass with dummy CI env (public routes prerender: `/` and
  `/campaigns` static, `/campaigns/[id]` SSG) **and** with real env (all 7
  slugs prerendered)
- E2E (`npx playwright test`): 16/16 — run against the local dev server
  (port 3000 reuse), not a dummy-env production build; CI remains the
  authoritative dummy-env gate on push
- Cache behavior verified on a real-env production build (`next start`):
  `x-nextjs-cache: HIT` + `s-maxage=300, stale-while-revalidate` on `/` and
  `/campaigns/[slug]`; HIT on `/sitemap.xml` (14 URLs)
- Live against dev: catalogue renders with UZ copy, translated category
  pills, open-first ordering, working filter (Ta’lim → EduLearn VR only),
  per-card links; per-campaign og:image verified by temporarily attaching a
  gallery URL to `quantumsecure` (restored to `[]` afterwards)
- **Not verified live:** the admin-transition → cache-purge path (driving a
  real takedown against dev would rewrite real campaign state); it is a thin
  composition of framework primitives, covered by typecheck + review
- Database tests: not run this PR — no migration, no RPC/grant change, and
  the Phase 2 run (10 files / 99 tests) is hours old on the same chain

## Previous PR — Phase 5 supporter + administrator slices (release-plan Phase 2)

- PR/branch: `codex/phase-2-product-gaps` (3 scoped commits + 1 lint fix)
- Commits: `7635206` (supporter), `d13471a` (admin), `9f450b8` + `4922194` (error handling)
- Date: 2026-08-09
- Summary: Completed the two remaining Phase 5 role slices queued in this
  file's "Next task", plus the error-swallow cleanup both of them depended on.
  No migration; frontend + services only.
  - **Supporter slice.** The campaign page now reads the viewer's own ACTIVE
    reservation (`use-my-reservation`, RLS-scoped) and renders an
    `ExistingReservationCard` (amount, tier, ref, Update + Cancel with
    confirmation); the reserve modal and header CTA reframe as an update when
    a reservation exists (prefilled amount + reselected tier — the RPC has
    always upserted in place per ADR-016, the UI finally says so); the
    history table gains an Update action for active rows; the history detail
    page renders a distinct load-error state instead of "reservation not
    found".
  - **Administrator slice.** `/admin/campaigns/[slug]` no longer renders
    blank after a load-failure toast — the hook separates `error` (in-place
    retry card) from `notFound` (its own card); `/admin/settings` hides the
    platform-fee editor behind `PAYMENTS_ENABLED` (it edits a setting only
    the dormant settlement RPC reads — the ADR-018 deferral, now resolved).
  - **Error handling.** The remaining live `const { data } =` swallow sites
    are fixed: sitemap slugs throw instead of serving an empty sitemap (an
    SEO deindex signal); `getMyProfile`/`getMyPreferences` throw instead of
    answering blanks/defaults a later save would persist (profile pages
    block the form behind a shared `LoadErrorState` with retry; settings
    surfaces toast that shown toggles may be defaults); history/rewards/
    founder-edit hooks expose distinct error states their pages render. The
    dormant Xazna route and payout tracker keep their swallows deliberately
    (PAYMENTS_ENABLED-gated, payment-phase scope). `reservation-service` no
    longer guesses a campaign by re-slugifying its NAME when `campaignId` is
    missing (wrong for collision-suffixed slugs) — it refuses instead.
  - 29 new message keys across EN/UZ/RU (1936 keys, full parity).

### Verification — Phase 2 slices (2026-08-09)

- Typecheck (`npx tsc --noEmit`): Pass (exit 0)
- Lint (`npm run lint`): Pass — the new `react-hooks/set-state-in-effect`
  rule flagged two synchronous error resets, fixed in `4922194`
- Format check (prettier over changed paths): Pass
- Message check (`npm run check:messages`): Pass — 1936 EN keys, uz/ru parity
- Unit tests (`npm test`): Pass — 14 files, 156 tests (no new units: the new
  logic is thin hook/RLS-read wiring; the underlying upsert/cancel behavior
  is covered by `tests/database/reservation-hardening.test.ts`)
- Database tests (`npm run test:db`): Pass — 10 files, 99 tests, full
  `0001`–`0037` disposable-stack reset (no migration this PR; run as the
  standard regression gate)
- Build (`npx next build`, dummy Supabase env): Pass (exit 0)
- Live browser verification against dev (real `investor@example.com` and
  `admin@example.com` sessions): existing-reservation card renders on
  `quantumsecure` with the correct amount/tier/ref and the update-framed CTA;
  history shows Update+Cancel on active rows only and the detail page still
  resolves `RSV-4E70D317F5`; `/admin/settings` shows only the review-gate
  card; `/admin/campaigns/no-such-campaign-xyz` renders the new not-found
  card in place; `/admin/campaigns/quantumsecure` still renders fully.
- **Limitation:** the reserve modal's update framing could not be _painted_
  in the Browser pane — the pane wasn't compositing frames, so the Modal
  component's `requestAnimationFrame` mount never fires (same environment
  artifact recorded in the Step 11 session; `open=true` propagation was
  verified via the body scroll-lock side effect). The error states
  (LoadErrorState branches) were not exercised live — they require inducing
  DB failures; covered by typecheck and code review.

## Previous work — Phase 1 environment split (2026-08-09, infrastructure, no PR)

Executed from the release plan agreed 2026-08-09 (Phase 1: secure the
operating foundation). No application code changed; docs only in the repo.

- **New production Supabase project**: `1fund-prod`, ref `oltqccakedllyiqvwilm`,
  eu-central-1, in a **new dedicated org `1fund-production`**
  (slug `xummlxkpmatjiafdxedf`) so it can be upgraded to Pro without paying for
  dev. The old project `jgyxwxdazihmmlgvjhxh` is now **dev-only** and keeps the
  demo/seed data; the repo stays CLI-linked to dev.
- **Full migration chain `0001`–`0037` applied** to prod via
  `db push --db-url` (clean run, idempotent-drop NOTICEs only). **Never
  seeded** — prod starts with zero users/campaigns by decision (demo data stays
  in dev; real content arrives in Phase 7).
- **Boundary verification on prod, 6/6 passed**: anon `campaigns` select
  returns `200 []`; anon `profiles` select denied `42501`; anon `pledges`
  insert denied; `platform_settings` rows present (`review_gate_enabled` true,
  `platform_fee_rate` 0.07); all four storage buckets exist; auth settings
  reachable with `mailer_autoconfirm: false` (confirm-email ON).
- **Auth URL config applied to prod via Management API** and verified with
  `generate_link` per the runbook (allowed apex redirect preserved; disallowed
  localhost redirect replaced by the Site URL; throwaway verification user
  deleted afterwards — prod back to zero users). Site URL `https://1fund.uz`;
  allowlist = apex + www + `1fund-chi.vercel.app` wildcards, **no localhost**.
- **Dev DB password rotated** (the credential exposed in the July hand-zip)
  via the Management API; `.env.local` updated; new password verified with
  `supabase migration list`. **Service-role/JWT rotation on dev is deliberately
  deferred** until Vercel flips to prod — rotating now would take down the
  live site, which still runs on dev keys.
- **Prod credentials** live only in the gitignored `.env.prod-credentials`
  (URL, anon key, service key, DB password) — freshly minted, never exposed.
- Runbook updated: §1 environments table (two-project layout), §3 auth
  checklist items marked done for prod with per-project allowlists, §9
  rotation status.

**Still open to finish Phase 1 (owner actions):** ~~upgrade org
`1fund-production` to Pro~~ (done 2026-08-09; daily backups verified and the
restore drill executed — see "Latest operations work" above); switch
the three Supabase env vars on Vercel's Production environment to the
`.env.prod-credentials` values and redeploy (site will show an empty
marketplace by decision); after that switch, rotate dev's JWT/service key from
the dashboard; ~~buy GitHub Pro, then required checks get configured on
`main`~~ (done 2026-08-10 — see Blockers); register the real admin account on
prod and promote it via service role.

## Previous PR — per-campaign Telegram channel

- PR/branch: `feat/campaign-telegram-channel` (committed and merged to `main`)
- Commit: `14ab377`
- Date: 2026-08-08
- Deployment: merged fast-forward into `main` (`629121a..14ab377`, 13 commits —
  Steps 1–11 plus this feature) and pushed, which auto-deployed to
  `1fund-chi.vercel.app`. This was the first time any of the Step 1–11
  hardening reached production; see "Production deployment" below for the
  defect that merge fixed.
- Summary: Added an admin-provisioned private Telegram channel per campaign.
  Product model: an administrator creates the channel by hand and pastes its
  invite link **while approving** the campaign; the founder then gets a join
  button on their campaign page, and a supporter gets one once they hold an
  active reservation. Full rationale and the rejected alternatives are in
  ADR-019. **This is a scope change** relative to `03-engineering-roadmap.md`
  (Phase 5's supporter/administrator slices were next) — recorded per
  `02-mvp-scope.md` §10. Neither queued slice was touched.
  - `0037_campaign_telegram_channel.sql` adds `campaign_telegram_channels`
    (campaign_id PK, invite_link, set_by, timestamps). A **separate table, not
    a `campaigns` column**: 0029 grants `anon` table-level SELECT on
    `campaigns` (the invite would be world-readable) and 0031 grants
    `authenticated` table-level UPDATE (the owning founder could overwrite an
    admin-controlled value). PostgreSQL cannot subtract one column from either
    grant.
  - The table carries **no insert/update/delete grant for browser roles at
    all**, so a direct PostgREST write fails at the privilege layer before RLS
    — same posture as `kyc_verifications`/`transactions`. Writes exist only
    through two `is_admin()`-gated SECURITY DEFINER RPCs, both audited.
  - Read access is `can_read_campaign_telegram()`: campaign owner, authorized
    admin, or a supporter with an **active** reservation on a campaign in a
    public lifecycle state — mirroring the rule 0030 already applies to the
    tier invite. Cancelling a reservation or taking a campaign down withdraws
    access on the next read. No component decides visibility; they render what
    RLS returned.
  - `admin_set_campaign_status` is **replaced with a 4-argument version**
    (`p_telegram_link`); the 3-arg signature is dropped. Approving and
    reinstating store the link and flip the status in one transaction, so no
    campaign can reach `active` without a channel. A link on a send-back or
    takedown is rejected, not ignored (SQL-006).
  - **Caught a real regression mid-implementation**: the first draft of the
    replacement RPC was rebuilt from 0017's body, but 0031 — not 0017 — is the
    current definition. That silently dropped 0031's active/verified-founder-
    owner checks, its `for update of c / for share of p` lock, and
    `search_path = ''`. Rebuilt on 0031 verbatim, and added a dedicated
    regression test so the same mistake cannot recur silently.
  - Link validation is host-anchored at both layers (`is_valid_telegram_invite`
    CHECK constraint + `utils/telegram-link.ts`): `https://t.me/…` or
    `https://telegram.me/…` only, so `t.me.evil.com` and `evil.com/t.me/` are
    rejected (INPUT-001). The constraint is the authority; the TS mirror only
    improves the operator's error message (INPUT-003).
  - UI: admin approve/reinstate now goes through a required-link modal, plus a
    channel card for rotating the link out of band; the founder gets a banner
    on their campaign detail page; the supporter gets a join button on the
    reservation confirmation and on the campaign page. One shared
    `TelegramJoinButton`.
  - **The per-tier `reward_tiers.telegram_link` (0009) is retired from the
    UI, not deleted from the data.** Removed from the create wizard, rewards
    tab, `reward-tiers-service.ts`, and the supporter reward card. The column,
    migration 0009, and both projections (0029/0030) are untouched, and
    `saveRewardTiers` now **omits** the column from its write payload rather
    than sending `null` — so no stored value is destroyed and the change is
    reversible.
  - 24 new message keys across EN/UZ/RU, 9 retired (1908 keys, full parity).

## Previous PR

- PR/branch: `codex/step-11-founder-critical-workflow`
- Commit: this status record ships in the verified Step 11 branch commit; use branch HEAD
- Date: 2026-08-04
- Summary: Completed Step 11 / Phase 5 **founder slice** (the prompt explicitly
  permits splitting by role; supporter and administrator are follow-up PRs).
  - Audited all three role surfaces first. Administrator is essentially
    complete already (moderation queue with required reasons, KYC decisions,
    suspend/reactivate, audit log, announcements — all live and DB-backed);
    supporter is complete except reservation-_update_ discoverability. The one
    genuinely journey-blocking gap was on the founder side, and had been
    flagged open since Step 8 (ADR-015).
  - **Closed that gap.** A founder whose campaign an admin sent back to
    `draft` previously had no in-app path forward: the reason lived only in a
    notification's free text, the detail page never even selected `status`,
    the project card had no `draft` badge, and no app code performed
    `draft→submitted`. Now: `ModerationStatusBanner` shows the admin's actual
    decision message with its date (draft/cancelled) or an in-review note
    (submitted), plus a working **Resubmit for review** button.
  - Reused existing database capability rather than adding surface — no
    migration. Feedback comes from the `campaign_status` notification
    `admin_set_campaign_status` already writes (fetched only for
    draft/cancelled); resubmit rides the `draft→submitted` transition
    `enforce_campaign_status_by_owner` already permits. Full rationale in
    ADR-018.
  - `resubmitCampaign` treats a zero-row UPDATE as an error: an owner-scoped
    UPDATE matching nothing the caller owns is a silent no-op under PostgREST
    (null error, no exception), which would otherwise show a false
    "Campaign resubmitted" toast. Confirmed live that a non-owner's identical
    call returns no row.
  - Added the dashboard `NextActionBanner` (draft campaigns needing
    attention, linked) — previously the dashboard gave no contextual guidance
    at all — and the missing `draft` badge on the founder project card.
  - Fixed two silent-swallow error paths that made a real Supabase failure
    indistinguishable from "no data": `use-project-updates.ts` (which
    admitted it in its own comment) and the shared `hooks/use-notifications.ts`
    (no `catch` at all). Both now expose a distinct error state, rendered by
    `UpdatesTimeline` and `NotificationsList`.
  - 14 new message keys across EN/UZ/RU (1893 keys, full parity).
  - Verified live against DEV with real authenticated sessions (admin, owning
    founder, non-owning founder) driving the exact queries the new code
    issues — 9/9 checks. Added `tests/unit/resubmit-campaign.test.ts`
    (5 cases, exploit-first). **Visual browser rendering was not confirmed** —
    see Verification.

## Previous PR — Step 10 / Phase 4 server-side route protection

- PR/branch: `codex/step-10-server-route-protection`
- Commit: this status record ships in the verified Step 10 branch commit; use branch HEAD
- Date: 2026-08-03
- Summary: Completed Step 10 / Phase 4 server-side route protection.
  - Audited proxy.ts/middleware.ts (session-refresh + session-presence gate
    only, unchanged), the three role shells (client-only role/status checks,
    `null` while pending — a blank-screen flash, not a spinner), the three
    role layouts (client pathname-based chrome selection, no auth of their
    own), `utils/supabase/server.ts` (one prior caller, a Route Handler,
    never used to gate a layout), and `utils/supabase/admin.ts` (confirmed
    exactly 2 importers, both server-only).
  - Added `utils/supabase/require-role.ts`:
    `requireUser`/`requireActiveUser`/`requireFounder`/`requireSupporter`/
    `requireAdmin`, server helpers built on the existing SSR client.
    `app/founder/layout.tsx`, `app/supporter/layout.tsx`, and
    `app/admin/layout.tsx` became async Server Components calling the
    matching helper before rendering anything; the previous client-side
    chrome-selection logic moved unchanged into a new
    `_components/*-layout-client.tsx` child, rendered only after the server
    check passes. Full contract and rationale in ADR-017.
  - Kept every existing client-side shell check as defense-in-depth (none
    removed) — the conservative reading of "remove redundant client checks
    only when safe," since Next.js does not guarantee the server layout
    re-runs on every client-side `<Link>` navigation within a segment.
  - Fixed a real, pre-existing inconsistency found during the audit:
    `AdminShell` folded suspension into the generic wrong-role redirect (no
    sign-out, no toast), unlike the founder/supporter shells. Aligned it to
    the same `/login?suspended=1` + sign-out pattern.
  - Since a Server Component cannot mutate cookies during render, the new
    server-side suspended redirect cannot itself sign the account out;
    `/login`'s existing `?suspended=1` handler now calls
    `supabase.auth.signOut()` on arrival, so both the shell-driven and the
    new server-driven paths converge on the same fully-signed-out state.
  - `requireUser`/`requireActiveUser` treat any thrown error resolving the
    session or profile (e.g. an unreachable/misconfigured Supabase project)
    as "not authenticated" and redirect to `/login`, matching
    `updateSession`'s existing missing-env fallback rather than 500ing.
  - Added `tests/unit/require-role.test.ts` (12 cases, mocked SSR
    client/`next/navigation`): no session, wrong role, suspended, correct
    role, and the error-becomes-redirect fallback, for all five helpers.
    Exploit-first: temporarily disabling `requireFounder`'s role comparison
    made exactly the wrong-role test fail; restored and reconfirmed.
  - Added `tests/e2e/route-protection.spec.ts` (4 cases, dummy-Supabase-env-
    safe): unauthenticated redirect for the three previously-uncovered
    dashboard routes, proven at the HTTP layer (`maxRedirects: 0` surfaces
    the raw 307 — rules out a client-side bounce/flash); and a static scan
    of every built client chunk for `SUPABASE_SERVICE_ROLE_KEY`/
    `createAdminClient` (BOUNDARY-001), finding none.
  - No migration, no schema/RPC change — `proxy.ts`, `middleware.ts`, and
    `AdminMfaGate` were not modified.
  - Live-verified against the linked DEV project with a real browser session
    (not just the dummy-env e2e suite): a real founder session hitting
    `/supporter/dashboard` and `/admin/dashboard` both produced a genuine
    307 in the dev-server log; the same account's `profiles.status` was
    flipped to `suspended` via the service-role client, `/founder/dashboard`
    then 307'd to `/login?suspended=1` and the login page rendered the real
    sign-in form (confirming an actual sign-out, not just a redirect), and
    the account was restored to `active` immediately after; a real admin
    login rendered the live `/admin/dashboard` (200, real data, no MFA
    challenge — correct with `NEXT_PUBLIC_ADMIN_MFA_REQUIRED` off in dev).
    Final clean-stack suite: 9 files / 86 database tests (unchanged). Unit:
    11 files / 131 tests. E2E: 16/16 Playwright specs.

## Previous PR — Step 9 / Phase 3 reservation lifecycle stabilization

- PR/branch: `codex/step-9-reservation-hardening`
- Commit: this status record ships in the verified Step 9 branch commit; use branch HEAD
- Date: 2026-08-03
- Summary: Completed Step 9 / Phase 3 reservation lifecycle stabilization.
  - Audited `create_reservation`/`cancel_reservation` (0021/0022/0030/0031/ 0036) and every founder-facing reservation aggregate against the full
    required contract (role, active account, campaign state, deadline,
    non-self-reservation, reward ownership, amount rules, duplicate policy,
    term snapshots, cancellation history, active-only aggregates) and found
    it **already correct** — no new migration this PR. Full contract
    recorded in ADR-016, including the deliberate decision not to add
    `expired`/`converted` reservation states (premature without campaign-
    level settlement automation, which stays payment-phase territory per
    ADR-001/ADR-015).
  - Fixed one real copy defect: the landing FAQ's "missed goal" answer
    claimed a reservation "simply lapses" — false, since no expiry mechanism
    exists (confirmed by 0036's own comment). Reworded in EN/UZ/RU to state
    plainly that nothing happens automatically and the supporter can cancel
    any time.
  - Added `tests/database/reservation-hardening.test.ts` (10 cases) covering
    every required scenario, several previously implemented-but-unverified
    anywhere: a reward tier from a different campaign, an amount below a
    tier's floor, a data-anomaly self-reservation case (a supporter can
    never legitimately own a campaign, so the guard was constructed via a
    service-role insert to actually exercise it), and the aggregate
    correctly excluding a cancelled reservation's amount/count.
  - Added the program's first reservation-related E2E coverage
    (`tests/e2e/smoke.spec.ts`, now 12 specs): `/supporter/history` requires
    a session, and the FAQ states the corrected copy — both dummy-Supabase-
    env-safe. The FAQ spec was proven non-vacuous by temporarily reverting
    the copy fix and confirming it fails exactly as expected.
  - Exploit-first (test-bug class, same lesson as Step 8): a fixture
    campaign's deadline wasn't in the canonical Asia/Tashkent form, so
    `update_campaign_v1`'s economic-term lock correctly rejected an
    "unchanged" edit in one new test — fixed in the fixture (canonical
    default deadline + echoing the row's real stored values), not the
    migration (there was none to fix).
  - No migration to apply to DEV, no type regeneration needed (no schema/RPC
    change). Final clean-stack suite: 9 files / 86 database tests; 12/12
    E2E specs.

## Previous PR — Step 8 / PR 2C deadline and lifecycle

- PR/branch: `codex/step-8-deadline-and-lifecycle`
- Commit: `b0d8f75`
- Date: 2026-08-03
- Summary: Completed Step 8 / PR 2C deadline normalization and lifecycle enforcement.
  - Implemented ADR-004 (accepted 2026-07-31, never implemented): campaign
    deadlines now correctly represent "open through end of date in
    `Asia/Tashkent`" instead of UTC midnight of that date (which was 05:00
    local time). New `campaign_deadline_from_date(date)` helper is the single
    conversion used by both `create_campaign_v1` and `update_campaign_v1`.
    All 7 existing DEV campaign deadlines were recomputed in place (reviewed,
    reversible-in-intent data migration — same calendar date, corrected
    instant); preflight/postflight reads confirmed the exact expected shift
    with no status changes.
  - Closed a real, previously-open gap: `create_reservation` checked only
    `status = 'active'`, never the deadline — an expired-but-not-yet-closed
    campaign could accept reservations indefinitely (no settlement job exists
    yet). New canonical `is_campaign_open(campaign_id)` predicate
    (`status = 'active' and deadline > now()`) is now the single source of
    truth, used by `create_reservation` and (defensively, though dormant)
    `create_xazna_invoice`.
  - Verified — did not rebuild — that founder self-approval is already
    blocked (existing `enforce_campaign_status_by_owner` trigger) and that
    `admin_set_campaign_status` already handles legal moderation transitions
    with an audit trail. Deliberately did **not** add a new founder-facing
    "submit for review"/resubmit RPC or UI: an audit found zero app code
    uses the founder-initiated `draft→submitted` transition today even
    though it's already legal at the database level — building that UI is a
    new feature, not lifecycle hardening, and is deferred (ADR-015).
  - Added `tests/database/deadline-and-lifecycle.test.ts` (8 cases).
    Exploit-first, three real transcription bugs caught reconstructing
    `create_reservation`'s body to add the deadline check (before any
    evidence was collected): a wrong snapshot column name
    (`reward_tier_amount_snapshot` vs. the real
    `reward_tier_amount_uzs_snapshot`, which broke reservations in 5 of 8
    test files), two silently-dropped `on conflict` update columns plus the
    `updated_at` bump, and a wrong `RETURNING` clause that would have
    returned a phantom `reservation_ref` on re-reserve instead of the row's
    real one — all found by diffing character-for-character against the
    original 0031 definition. Separately, temporarily removing the new
    deadline check reproduced exactly one expected failure. Two of Step 7's
    existing test fixtures used the old deadline convention and stopped
    round-tripping under the new one — fixed in the fixtures. Final
    clean-stack suite: 8 files / 76 database tests.
  - Applied `0036` to linked DEV (schema lint clean on the first attempt),
    regenerated types (2 new function signatures, no other drift), and ran a
    live check against two real DEV campaigns naturally expired-but-`active`
    as of this review (`quantumsecure`, `greenmobility`): confirmed
    `is_campaign_open` returns `false` and a real supporter session's
    `create_reservation` call is rejected. Staging/production unchanged.

## Previous PR — Step 7 / PR 2B transactional campaign editing

- PR/branch: `codex/step-7-transactional-campaign-update`
- Commit: `b778b2c`
- Date: 2026-08-02
- Summary: Completed Step 7 / PR 2B transactional campaign editing and concurrency.
  - Replaced the multi-request `updateCampaign` client flow (campaign
    `UPDATE`, then `team_members` `DELETE`+`INSERT`, then `campaign_
milestones` `DELETE`+`INSERT`, no transaction, no concurrency check) with
    `update_campaign_v1(payload jsonb)`, a single SECURITY DEFINER RPC. Full
    contract recorded in ADR-014.
  - Optimistic concurrency reuses `campaigns.updated_at` (already trigger-
    maintained) as the version token instead of adding a new column. The row
    is locked with `SELECT … FOR UPDATE` before comparing, so two concurrent
    edits cannot both pass the check.
  - Closed a previously-open, already-decided gap: `funding_goal`/`deadline`
    were writable regardless of campaign status before this PR, contradicting
    ADR-006 ("Material economic fields are immutable after submission"),
    whose own Verification section had marked this "Pending." Now enforced:
    outside `draft`, a _changed_ value is rejected outright
    (`validation:`), not silently coerced. The edit UI now disables both
    inputs once the campaign leaves draft, with an explanatory note.
  - New `CampaignConflictError` (alongside the existing
    `CampaignValidationError`) lets `use-edit-project-form.ts` show a
    distinct toast for a stale-version conflict vs. a validation failure vs.
    an unexpected error (`updateConflict`/`updateValidationFailed` added to
    EN/UZ/RU).
  - Added `tests/database/transactional-campaign-update.test.ts` (5 cases).
    Exploit-first, two real bugs caught before evidence collection: (1)
    `returns table (campaign_id uuid, …)` auto-declares `campaign_id` as a
    PL/pgSQL variable for the whole function, making the bare `where
campaign_id = v_campaign_id` in the team/milestone deletes ambiguous —
    fixed by qualifying the column; (2) a test fixture used a non-midnight-
    UTC deadline, so a "send back the same date" edit didn't actually
    round-trip — fixed in the test, not the migration. Separately,
    temporarily removing the economic-lock check reproduced exactly one
    failure (a changed funding goal silently succeeding), confirming the
    lock does real work. Final clean-stack suite: 7 files / 68 database
    tests.
  - Applied `0035` to linked DEV (clean `db lint` on the first attempt this
    time), regenerated types, and drove the real edit page through a real
    browser session against founder2's one real (`ended`-status) campaign:
    confirmed both economic fields render disabled with correct values and
    the lock note shows, changed only the short description, saved, and
    verified via a service-role read that the description changed while
    `funding_goal`/`deadline` stayed byte-for-byte identical and `updated_at`
    advanced — then reverted the description. Staging/production unchanged.

## Previous PR — Step 6 / PR 2A transactional campaign creation

- PR/branch: `codex/step-6-transactional-campaign-create`
- Commit: `ebb7c8b`
- Date: 2026-08-02
- Summary: Completed Step 6 / PR 2A transactional campaign creation.
  - Replaced the multi-request `createCampaign` client flow (separate
    campaign/reward-tier/milestone/team-member inserts plus a best-effort
    `DELETE` "rollback") with `create_campaign_v1(payload jsonb)`, a single
    SECURITY DEFINER RPC. Full contract (input/output schema, error taxonomy,
    transaction contents, ownership checks, compatibility plan) recorded in
    ADR-013 per the task's required contract gate.
  - The whole payload is validated before any row is written; a PL/pgSQL
    function's writes are part of the calling transaction, so any exception —
    validation or a raw constraint violation — rolls back everything. No
    campaign can be left with zero reward tiers or partial children.
  - Collision-safe slug generation moved server-side (retry loop on
    `unique_violation`, no separate client preflight round trip) and is
    strictly more correct than before: the SECURITY DEFINER function sees
    every existing slug, including ones RLS would hide from the client.
  - Error taxonomy (`forbidden: …` / `validation: …` / unexpected) lets
    `services/campaign-service.ts` throw a typed `CampaignValidationError`
    that the create-wizard hook catches for a more specific toast
    (`createValidationFailed`, added to EN/UZ/RU); every other failure keeps
    the existing generic toast. No visual redesign.
  - Direct `campaigns_write`/`tiers_write`/`milestones_write`/`team_write`
    INSERT grants are deliberately left reachable (still used by the
    out-of-scope edit flow); no new founder-action audit table was added
    (this repo's only audit trail is admin-action-scoped) — both documented
    as deliberate non-additions in ADR-013, not oversights.
  - Added `tests/database/transactional-campaign-create.test.ts` (7 cases).
    Exploit-first: the first `jsonb_to_recordset(...) WITH ORDINALITY AS
t(cols)` syntax was invalid Postgres and caught immediately by the local
    suite; fixed to `ROWS FROM (...) WITH ORDINALITY`. Temporarily disabling
    the milestone-title check reproduced exactly one expected failure,
    confirming the validation does real work. `supabase db lint` caught one
    real warning (implicit enum assignment cast) — fixed. Final clean-stack
    suite: 6 files / 63 database tests.
  - Applied `0034` to linked DEV (with an in-place correction after the lint
    fix, via `migration repair` + re-push, since the fix landed minutes after
    the first push in this same uncommitted PR), regenerated types, and drove
    the real create-campaign wizard through a real browser session against a
    real seeded founder account five times — confirming actual RPC calls,
    correct reward-tier attachment, and correct collision-safe slugs live;
    all five test campaigns were cleaned up afterward. Staging/production
    were not changed.

## Previous PR — Step 5 / PR 1E Storage hardening

- PR/branch: `codex/step-5-storage-hardening`
- Commit: `714b03d`
- Date: 2026-08-02
- Summary: Completed Step 5 / PR 1E Storage policy hardening.
  - Audited all four active buckets (`campaign-images`, `campaign-videos`,
    `avatars` public; `kyc-documents` private) against every STORAGE-\*
    invariant. Role/active-status/ownership enforcement was already closed by
    0031; the one remaining gap was that `allowed_mime_types` validates the
    _declared_ Content-Type header, not the object's file extension, so a
    direct API call could declare an allowed type while naming the object
    anything.
  - `0033_storage_hardening.sql` adds an extension allowlist to the
    insert/update policies of the three **public** buckets only
    (`campaign-images` → jpg/jpeg/png/webp, `campaign-videos` → mp4/webm/ogg,
    `avatars` → jpg/jpeg/png/webp). `kyc-documents` is deliberately excluded —
    private bucket, no browser-rendering risk, and its path intentionally
    preserves the user's original filename.
  - Confirmed (rather than assumed) two known limitations stay accepted and
    out of this PR's scope per its own exclusion list ("media redesign"):
    object-to-campaign linkage, and full private delivery for the public
    buckets. Verified object names are cryptographically random (non-
    enumerable) and no bucket grants anonymous list/select, so STORAGE-006's
    "predictable object URLs" clause is satisfied even though an already-known
    public URL remains fetchable post-takedown — proven live, not just stated.
  - Added `tests/database/storage-hardening.test.ts` (8 cases). Exploit-first:
    temporarily reverting `0033`'s policy bodies reproduces exactly one
    failure (the extension-mismatch case), confirming the migration — not
    pre-existing 0031/0024 coverage — is what closes it. Final clean-stack
    suite: 5 files / 56 database tests.
  - Applied only `0033` to the documented linked DEV project, regenerated
    types (no diff), and ran a live check against DEV with a real seeded
    founder session (anon list is RLS-filtered to empty, extension mismatch
    rejected, valid upload/delete round trip still succeeds); staging and
    production were not changed.

## Previous PR — Step 4 / PR 1D disable legacy finance

- PR/branch: `codex/step-4-disable-legacy-finance`
- Commit: `5a76744`
- Date: 2026-08-02
- Summary: Completed Step 4 / PR 1D disable legacy finance.
  - Dropped the ordinary-client `pledges_insert` policy (no replacement — RLS
    defaults to deny) and revoked table-level insert/update/delete on `pledges`
    from `authenticated`/`anon`, closing both the RLS and grant layers.
  - Revoked execute on the legacy `create_pledge` RPC from every ordinary-client
    role, and on `create_xazna_invoice` from `authenticated` — the latter never
    enforced `is_supporter()` the way `create_reservation` does, so it is closed
    rather than patched; re-enabling it is future payment-phase work.
  - Confirmed `xazna_apply_payment` was already service-role-only (0026) and left
    it, the callback route, and admin-only settlement/payout/refund RPCs
    unchanged — those stay `is_admin()`-gated and are out of scope for this PR.
  - Deleted `services/pledge-service.ts`, a client-side `create_pledge` caller
    with zero importers — dead code that was also exactly the forbidden
    browser-initiated pledge-write path.
  - Audited `campaign_stats` (pledge-derived) and confirmed no live surface
    reads it; the MVP's displayed totals come from `campaign_interest_stats`
    (reservation-derived), which is structurally unaffected by this change.
  - Confirmed the raw card/CVV settings UI (`payment-methods-section.tsx`) was
    already `PAYMENTS_ENABLED`-gated at render time (build-time dead code when
    off) — no change needed there.
  - Added `tests/database/legacy-finance-shutdown.test.ts` (7 exploit-first
    cases) and `tests/unit/xazna-checkout-gate.test.ts` (2 cases). The final
    clean-stack suite passes 4 files / 48 database tests total.
  - Applied only `0032` to the documented linked DEV project, regenerated types
    (no diff — grants/policies don't change generated types), and ran a live
    read-only/negative-write check against DEV with a real seeded supporter
    session; staging and production were not changed.

## Previous PR — Step 3 / PR 1C role enforcement

- PR/branch: `codex/step-3-role-enforcement`
- Commit: `7c92036`
- Date: 2026-08-01
- Summary: Completed Step 3 / PR 1C role, status, and ownership enforcement.
  - Added canonical active-user, founder, supporter, admin, and campaign-owner
    helpers and used them consistently in RLS and security-definer RPCs.
  - Restricted campaign/content writes to active owning founders; reservation
    operations to active supporters acting on their own rows; KYC submission to
    the active founder/supporter owner; and notification writes to the active
    recipient's `read` column only.
  - Preserved the existing admin compatibility rule: active admins without a
    verified factor can enroll, while admins with a verified factor require an
    AAL2 session. Suspended admins are always denied. Campaign activation also
    requires an active, verified founder owner.
  - Hardened campaign image/video and avatar mutations with role/status and
    owner-folder checks while preserving current public reads. Full object-to-
    campaign linkage and private delivery remain the Storage roadmap task.
  - Added a rollout preflight that aborts on legacy non-founder campaign owners
    or non-supporter reservation owners instead of guessing a destructive
    repair. DEV passed with zero invalid rows.
  - Added adversarial Auth/PostgREST/Storage/MFA coverage. The final clean-stack
    suite passes 41/41 database tests, including fresh-install testimonial ACLs.
  - Applied only `0031` to the documented linked DEV project and regenerated
    types; staging and production were not changed.

## Previous PR — Step 2 / PR 1B campaign visibility

- PR/branch: `codex/step-2-campaign-visibility`
- Commit: `49f65a8`
- Date: 2026-08-01
- Summary: Completed Step 2 / PR 1B campaign visibility.
  - Replaced unconditional campaign/content reads with one database-enforced
    lifecycle, owner, and admin rule for campaigns, tiers, updates, milestones,
    team members, media fields, and reservation-interest aggregates.
  - Removed the private tier Telegram link from browser base-table reads and
    added owner/admin and reservation-owner projections.
  - Preserved supporter history after campaign takedown through a minimal
    relationship-scoped display projection; `0030` freezes those display fields
    at reservation/re-reservation time, preserves tier identity after deletion,
    and prevents campaigns with reservation history from being physically
    deleted. Full private campaign content remains hidden.
  - Made landing, public campaign detail, and sitemap routes dynamic so
    cancelled content is not retained for an ISR window.
  - Added 14 campaign-boundary integration tests (26 database tests total). The
    pre-fix suite failed all 6 initial exposure tests; the corrected suite also
    covers immutable display snapshots, suspended reservation writes,
    re-reservation, cancellation, campaign deletion, and tier deletion.
  - Applied `0029` and forward remediation `0030` to the documented linked DEV
    project and regenerated types; staging and production were not changed.

## Previous PR — Step 1 / PR 1A profile privacy

- PR/branch: `codex/step-1-profile-privacy`
- Commit: `231b912`
- Date: 2026-08-01
- Summary: Removed anonymous access to complete profile rows; added exact-field
  public founder, relationship supporter-name, and aggregate-only projections;
  migrated consumers; added the local database runner and 12 integration tests;
  applied `0027`/`0028` to DEV only.

## Previous PR — `chore/repository-security` (PR #14)

- Date: 2026-07-31
- Summary: Repository and credential-hygiene baseline. Added `.gitattributes`
  (repo-owned LF policy, binary rules, `.claude/**` export-ignore); normalized
  46 CRLF working-tree files with **zero** index churn; restored all 9 tests
  deleted in `97a6d92`; pinned the package manager; added `scripts/archive.mjs`
  (verified `git archive` export) and gitleaks secret scanning over tree and
  full history; added `format:check` to CI.

### Post-merge corrections (independent review of PR #14, 2026-08-01)

An adversarial read-only review of the merged PR found the engineering sound but
the **evidence record overstated**. Applied on top, no behaviour change:

- **Blocking:** three smoke specs were recorded as PAY-001/PAY-007 evidence.
  Rebuilding with `NEXT_PUBLIC_PAYMENTS_ENABLED=true` and re-running gives
  10/10 pass, so **none of them is PAY-001 evidence** — the two page specs only
  observe the `/login` auth redirect, and the Xazna spec rides the `!cfg.ok`
  arm because credentials are absent. Corrected the Verification and
  orientation-answer claims below and added the caveat inline in
  `tests/e2e/smoke.spec.ts`. The Xazna spec remains valid PAY-007 evidence.
- `.gitleaks.toml`: the DEV project-ref entry was a **global** value allowlist,
  which matches the secret of any finding anywhere — a Supabase pooler URI
  (`postgresql://postgres.<ref>:<password>@…`) embeds that ref and would have
  been silently suppressed. Re-scoped to `[[allowlists]]` with
  `condition = "AND"` + the three paths that legitimately carry it. The blanket
  `^\.env\.example$` path allowlist is likewise now a placeholder-value regex,
  so a real key pasted into that file is still caught.
- `README.md`: replaced the documented `git rm --cached -r . && git reset --hard`
  renormalize recipe with `git add --renormalize .` — the old one silently
  discards uncommitted work.
- `docs/mvp/HOW-TO-USE-CLAUDE-CODE.md`: the new `format:check` gate had prettier
  reformat a ` ```md ` fence, indenting `Transaction:` into the preceding list
  item. Fence changed to ` ```text `.

Those four follow-ups are closed by `chore/phase-0-hygiene-followups` above,
with one exception that turned out to be **not implementable**:

- ~~`npm run archive` does not run in CI~~ — now a step in `secret-scan`.
- ~~no dependency/vulnerability scan~~ — Dependabot added; the _blocking_ audit
  gate stays Phase 7 per `03-engineering-roadmap.md`.
- ~~the runbook does not document the `gitleaks git` permanent-failure trap~~ —
  `docs/PRODUCTION-RUNBOOK.md` §9.2.
- **`ci`, `secret-scan`, `e2e-smoke` cannot be marked required on `main`.**
  Measured, not assumed:

  ```text
  GET /repos/:owner/:repo/branches/main/protection → 403
  GET /repos/:owner/:repo/rulesets                 → 403
  "Upgrade to GitHub Pro or make this repository public to enable this feature."
  ```

  The repository is **private on a free GitHub plan**, where both branch
  protection and rulesets are paid features. This is a billing/visibility
  decision, not an engineering task — see Blockers.

## Production deployment (2026-08-08)

Before this date, **production had never received any of the Step 1–11
hardening.** `main` sat at `629121a` while migrations `0027`–`0036` were already
applied to the shared Supabase project, so the deployed frontend was old code
running against a hardened database. The consequence was user-visible and
severe:

- **every public campaign page returned "Kampaniya topilmadi"** (soft 404, HTTP
  200). `0028` revoked `anon` SELECT on `profiles`; old
  `app/campaigns/[id]/_data/get-campaign.ts` joined that base table
  (`owner:profiles!campaigns_owner_id_fkey`), got `42501 permission denied`, and
  discarded the error via `const { data } = …` — collapsing a permission failure
  into "not found". Verified on `greenmobility`, `quantumsecure`, and
  `samarkand-ceramics-studio`.
- the landing page reported **0 registered supporters** for the same reason.
- founder supporter lists would have shown **blank names**: `authenticated`
  keeps its `profiles` grant but RLS filters to the caller's own row, so the old
  `supporter:profiles(name)` embed returns `null` silently rather than erroring.
  Measured directly — the old path returned `{"supporter": null}` where the new
  `reservation_supporter_profiles` projection returned `Michael Roberts`.

All three are fixed by the merge (the new code uses `public_profiles` and the
scoped projections). Post-deploy verification against the production URL:
campaign pages render with founder attribution and all reward tiers; landing
shows 2 supporters / 1,100,000 soʻm reserved; real sign-in as founder and admin
lands on the correct dashboards; the founder supporters table shows the
supporter's actual name.

**Lesson for the next deploy:** this repository has one Supabase project shared
by local dev, DEV, and production, so a migration is a production change the
moment it is pushed, and any migration that changes a function signature or
revokes a grant _requires_ the matching frontend deploy in the same window.
`0028` sat un-deployed for a week; `0037` drops the 3-argument
`admin_set_campaign_status`, so migration and merge were run back-to-back this
time.

## Database state

- Latest migration: `0037_campaign_telegram_channel.sql` (new this PR)
- Migration applied locally: Yes; full `0001`–`0037` reset passed with no seed,
  three consecutive clean runs
- Migration applied DEV: **Yes** — `npx supabase db push` on 2026-08-08,
  applied cleanly. `npx supabase db lint --linked` reports no schema errors.
  Verified afterwards that the table exists for `service_role` and that an
  anonymous caller is refused with `42501 permission denied`.
- Migration applied staging: No
- Migration applied production: **Yes — the linked project _is_ production.**
  There is one Supabase project (`jgyxwxdazihmmlgvjhxh`) shared by local dev,
  DEV, and the deployed app, so this push changed production at the same
  moment. Recorded explicitly because previous entries listed DEV and
  production separately, which overstates the isolation that exists.
- Generated types current: **Yes, and now verified rather than spliced.** The
  predicted follow-up was performed: `npm run gen:types` was re-run against the
  linked project after the push and its output was diffed against the committed
  file — **byte-identical, no drift**. The hand-spliced definitions were
  therefore correct; they are now confirmed against the real schema.

## Verification — Telegram channel PR (2026-08-08)

Every command below was executed and passed; exit codes were captured
explicitly, not inferred from output text.

- Typecheck (`npx tsc --noEmit`): Pass (exit 0)
- Lint (`npm run lint`): Pass (exit 0); only the pre-existing stale
  `baseline-browser-mapping` data notice
- Format check (`npm run format:check`): Pass (exit 0), after
  `prettier --write` on the new files
- Message check (`npm run check:messages`): Pass — 1908 EN keys, uz/ru full
  parity
- Unit tests (`npm test`): Pass — 13 files, 143 tests (7 new in
  `tests/unit/telegram-link.test.ts`)
- Database tests (`npm run test:db`): Pass — 10 files, 99 tests (13 new in
  `tests/database/campaign-telegram.test.ts`), full `0001`–`0037` reset.
  Run three consecutive times, green each time.
- Exploit-first: removing the campaign-public-state clause from
  `can_read_campaign_telegram`'s reservation arm reproduced **exactly one**
  failure — a supporter still reading the invite after a takedown — proving
  the test is non-vacuous. Restored and reconfirmed 99/99. Separately, the
  0031-owner-checks regression described above was caught by an existing
  suite before any evidence was collected, and now has its own test.
- Build (`npx next build`, dummy Supabase env matching CI): Pass (exit 0)
- E2E (`npx playwright test`, dummy Supabase env matching CI): Pass — 16/16,
  unchanged. No new E2E specs: every new surface needs an authenticated
  session plus an approved campaign with a channel, which the dummy-Supabase
  CI environment cannot produce (the same Phase 7 harness gap already
  tracked).
- Linked DEV migration: **Not applied — see Blockers.**
- **Visual browser verification: attempted and NOT completed.** A dev server
  was pointed at the local Supabase stack (the only database with `0037`),
  but the app's CSP allows `connect-src` only for `https://*.supabase.co`, so
  the browser refused every request to `http://127.0.0.1:54321` and login
  could not complete. This is a pre-existing dev-experience limitation of the
  single environment-independent CSP in `next.config.ts`, not something this
  PR introduced, and the CSP was deliberately **not** weakened to work around
  it. The new components' compilation is covered by typecheck + build; their
  data and authorization are covered by the 13 database tests. Their rendered
  appearance is unconfirmed.
- Independent read-only review: Not run this PR.
- Secret scan: Not run locally; gitleaks is not installed. CI must run the
  working-tree and history scans on the eventual pull request.

## Verification — Step 11 (previous PR, unchanged)

All commands below were executed on branch
`codex/step-11-founder-critical-workflow` and passed. Exit codes were captured
explicitly, not inferred from output text.

- Typecheck (`npx tsc --noEmit`): Pass (exit 0)
- Lint (`npm run lint`): Pass (exit 0); only the existing stale
  `baseline-browser-mapping` data notice
- Format check (`npm run format:check`): Pass (exit 0) — after
  `prettier --write` on the 4 files it initially flagged
- Message check (`npm run check:messages`): Pass — 1893 EN keys, uz/ru full
  parity (14 new keys this PR)
- Unit tests (`npm test`): Pass — 12 files, 136 tests (5 new, in
  `tests/unit/resubmit-campaign.test.ts`). Exploit-first: removing
  `resubmitCampaign`'s zero-row guard reproduced exactly one failure, whose
  output showed it returning `{status: "submitted"}` — a false success — for
  a campaign the caller does not own; restored and reconfirmed 136/136.
- Database tests (`npm run test:db`): Pass — 9 files, 86 tests, unchanged.
  Full `0001`–`0036` reset; no migration this PR, run as the regression gate.
- Build (`npx next build`, dummy Supabase env matching CI): Pass — same route
  set as before this PR.
- E2E (`npx playwright test`, dummy Supabase env matching CI): Pass — 16/16,
  unchanged. **No new E2E specs**: the new founder surfaces all require an
  authenticated founder session with a `draft` campaign, which the
  dummy-Supabase CI environment cannot produce. This is the same
  authenticated-e2e-harness gap already tracked for Phase 7, not a new one.
- Live verification: Run against linked DEV with real authenticated sessions
  (admin, owning founder, second non-owning founder) exercising the exact
  queries the new code issues under real RLS — 9/9 checks passed, including
  the security-relevant non-owner case. Script was temporary and removed from
  the repo; full sequence recorded in ADR-018.
- **Visual browser verification: NOT performed.** The Browser pane was not
  compositing frames for most of the session, and once available, repeated
  sign-in attempts tripped GoTrue rate limiting. The same credentials
  authenticate from Node against the same project, so the blocker is
  environmental, not an app defect. The two new components' compilation is
  covered by typecheck + build; the data they render is covered by the live
  verification above. Their rendered appearance is unconfirmed.
- Linked DEV migration: N/A — no new migration this PR.
- Independent read-only review: Not run this PR.
- Secret scan: Not run locally; gitleaks is not installed. CI must run the
  working-tree and history scans on the eventual pull request.
- Branch protection: Not configurable — see Blockers.

### Step 10 verification (previous PR, unchanged)

All commands below were executed on branch `codex/step-10-server-route-protection`
and passed. Exit codes were captured explicitly, not inferred from output text.

- Typecheck (`npx tsc --noEmit`): Pass (exit 0)
- Lint (`npm run lint`): Pass (exit 0); emitted only the existing stale
  `baseline-browser-mapping` data notice
- Format check (`npm run format:check`): Pass (exit 0) — after running
  `prettier --write` on the one new file it initially flagged
  (`tests/e2e/route-protection.spec.ts`)
- Message check (`npm run check:messages`): Pass (1879 EN keys, uz/ru full
  parity — unchanged, no message-file edits this PR)
- Unit tests (`npm test`): Pass — 11 files, 131 tests (12 new, in
  `tests/unit/require-role.test.ts`). Exploit-first: temporarily disabling
  `requireFounder`'s role check reproduced exactly one failure (the
  wrong-role test); restored and reconfirmed 131/131.
- Database tests (`npm run test:db`): Pass — 9 files, 86 tests, unchanged.
  The runner reset the full `0001`–`0036` chain and stopped the disposable
  stack afterward. No migration this PR, so no schema-level regression risk
  was expected; run anyway as the standard regression gate.
- Linked DEV migration: N/A — no new migration this PR.
- Linked DEV schema lint: N/A — no schema change this PR.
- Live verification: Run against the linked DEV project with a real browser
  session (dev server on `.env.local`) rather than a script — see the Latest
  completed PR summary above for the exact sequence (wrong-role 307s for a
  real founder session, a real suspend/redirect/sign-out/restore cycle, and
  a real admin login rendering `/admin/dashboard`).
- Build (`npx next build`, dummy Supabase env matching CI): Pass — 39 routes
  generated, same route set as before this PR.
- E2E (`npx playwright test`, dummy Supabase env matching CI): Pass — 16/16
  Playwright specs (4 new, `tests/e2e/route-protection.spec.ts`).
- Independent read-only review: Not run this PR — no second reviewing session
  was requested.
- Secret scan: Not run locally; gitleaks is not installed. CI must rerun the
  working-tree and history scans on the eventual pull request.
- Branch protection: Not configurable — see Blockers.

## Corrections to `01-current-project-review.md`

The static review was written against a hand-made ZIP, not the Git repository.
Three of its claims did not hold and should not be carried forward:

- **Review #10 ("working tree has all tests deleted")** — understated. The tests
  were **committed** as deleted in `97a6d92`, so they were absent from `HEAD`
  and **CI was red on `main`**: `vitest run` exits 1 with "No test files found".
  All 9 were still valid against current source and were restored unmodified.
- **Review #11 ("~6.5k insertions / 7.5k deletions of lockfile and CRLF churn")**
  — did not exist. The working tree was clean. The real defect was that no
  `.gitattributes` existed and `core.autocrlf=true` was set repo-locally, leaving
  46 files LF-in-index / CRLF-on-disk. That is why `format:check` failed on 32
  files whose only defect was line endings.
- **Review #1 ("archive exposes credentials")** — the _archive_ did; the
  _repository_ never has. No `.env`/`.pem`/`.key` was ever committed
  (`git log --diff-filter=A`), and a gitleaks scan of all 118 commits finds
  nothing. No history rewrite is required — only credential rotation.

## Known launch blockers from review

Still open (Phase 4+):

- campaign lifecycle transitions themselves (submitted→active/draft,
  active→cancelled, cancelled→active) are unchanged from before Phase 2 —
  `admin_set_campaign_status` already handled them safely; settlement
  (active→successful/ended) remains payment-phase territory (ADR-001);
  no founder-facing resubmit UI exists (deliberately deferred, ADR-015).

Closed by this PR:

- ~~role/status enforcement for founder/supporter/admin routes lived only in
  a client component, rendering a blank screen while it round-tripped to
  Supabase before redirecting~~ — `utils/supabase/require-role.ts` plus
  Server Component role layouts (ADR-017) now reject an unauthenticated,
  wrong-role, or suspended request before any protected UI ships, for every
  route under `/founder`, `/supporter`, and `/admin` (including the founder
  campaign-preview route, which previously had no auth check of its own).
  PostgreSQL/RLS remains unchanged and is still the final authorization
  boundary (ADR-002) — this closes the UX/defense-in-depth gap, not a
  database gap.

Closed by Step 9:

- ~~reservation lifecycle unverified against the full required contract~~ —
  audited `create_reservation`/`cancel_reservation` and every founder-facing
  aggregate against role/status/deadline/self-reservation/reward-ownership/
  amount/duplicate-policy/snapshot/history requirements; all were already
  correct (ADR-016). Added `tests/database/reservation-hardening.test.ts`
  (10 cases) proving several scenarios that had zero prior coverage anywhere.
- ~~zero reservation-related E2E coverage~~ — added 2 specs
  (`tests/e2e/smoke.spec.ts`): reservation history requires a session, and
  the FAQ states accurate no-payment/no-auto-lapse copy.
- ~~FAQ claimed reservations "lapse" with no expiry mechanism to back it
  up~~ — reworded in EN/UZ/RU; the false claim would have violated PAY-005
  if left uncorrected.
- ~~deadlines not enforced consistently in write paths~~ —
  `0036_deadline_and_lifecycle.sql` adds the canonical `is_campaign_open`
  predicate (status + deadline) and uses it in `create_reservation`
  (previously deadline-blind entirely) and `create_xazna_invoice`. Also
  implements ADR-004's Asia/Tashkent business-date rule, previously accepted
  but never implemented — deadlines were stored as UTC midnight (05:00 local
  time) until this PR.
- ~~campaign **edit** operations are non-transactional~~ —
  `0035_transactional_campaign_update.sql` / `update_campaign_v1` locks the
  campaign row, checks optimistic concurrency against `updated_at`, and
  updates the campaign plus replaces team members and milestones atomically,
  replacing the old four-separate-request client flow with no concurrency
  protection. Reward-tier editing is unchanged (still direct writes, still
  out of scope — it has its own dedicated Rewards-tab flow).
- ~~core campaign terms (funding goal, deadline) editable after
  activation~~ — `update_campaign_v1` rejects a changed `funding_goal`/
  `deadline` outside `draft` status (ADR-006, previously accepted but
  unimplemented). The edit UI disables both inputs once the campaign leaves
  draft.
- ~~campaign **create** operations are non-transactional~~ —
  `0034_transactional_campaign_create.sql` / `create_campaign_v1` inserts the
  campaign plus reward tiers, milestones, and team members atomically, with
  full payload validation and a collision-safe slug, replacing the old
  multi-request-plus-best-effort-rollback client flow. Editing is unchanged.
- ~~legacy pledge writes and RPCs can create false financial data~~ —
  `0032_disable_legacy_finance.sql` drops the ordinary-client pledge-insert
  policy, revokes the table-level grants and both `create_pledge` and
  `create_xazna_invoice` execute grants, and deletes the dead client call site.
  Admin-only settlement/payout/refund RPCs remain `is_admin()`-gated and were
  out of scope.
- ~~incomplete founder/supporter database role enforcement~~ —
  `0031_role_status_enforcement.sql` standardizes active role helpers and closes
  campaign, child, reservation, KYC, notification, admin, and active Storage
  mutation boundaries with ownership checks;
- ~~public access to unpublished campaigns and child records~~ —
  `0029_campaign_visibility.sql` enforces public lifecycle states, owner/admin
  exceptions, inherited child/aggregate visibility, and private tier fields;
  `0030_reservation_display_snapshots.sql` prevents the narrow reservation
  history exception from exposing later private edits;
- ~~public access to private profile columns~~ — `0028_profile_privacy.sql`
  removes anonymous base-table access and exposes only the ADR-003 allowlist;
- ~~sensitive credentials and metadata included in shared archive~~ — `npm run archive`
  now builds from a commit and asserts the manifest against a denylist; CI blocks
  committed secrets. **Rotation of the already-exposed credentials remains open —
  see Blockers.**

## Answers to the orientation open questions

- **Which tests exist in Git HEAD?** None did — 8 vitest units + 1 Playwright
  spec were committed as deleted in `97a6d92`. All are restored and passing.
- **Is `yarn.lock` authoritative?** Yes. It is the only tracked lockfile
  (`yarn lockfile v1`, Yarn Classic). Now pinned via `packageManager` and
  protected by gitignoring competing lockfiles.
- **Is any payment route reachable when `PAYMENTS_ENABLED` is false?** **Now
  proven at the database level (PR 1D).** Route-level gating was already
  implemented (`notFound()`/`redirect()`/503 responses) but only UI-observable.
  `tests/database/legacy-finance-shutdown.test.ts` now proves, under a real
  authenticated session, that `create_pledge`, `create_xazna_invoice`, and a
  direct `pledges` insert are all rejected by Postgres regardless of the
  frontend flag's state, and the linked-DEV live check confirms the same
  against the real hosted project. What remains unproven by an automated test:
  the admin-only settlement/payout/refund RPCs' behavior once a campaign
  actually reaches `successful` — out of scope for PR 1D, tracked under
  campaign lifecycle/transactional-write work.
- Deployed profile, campaign-visibility, role/status/ownership, legacy-finance,
  Storage-hardening, transactional-campaign-create/update, deadline/
  lifecycle, reservation-lifecycle, and now server-side route-protection
  boundaries are all audited and test-evidenced through Phase 4. Object-to-
  campaign linkage, private delivery for public buckets, and a founder-facing
  resubmit UI remain later work.

## Decisions added

ADR-019 records the per-campaign Telegram channel: the separate table (rather
than a `campaigns` column, which 0029's anon SELECT grant and 0031's
authenticated UPDATE grant both make unsafe), the no-client-write-grant
posture, the owner/admin/active-reserver read rule, activation requiring a
channel in the same transaction as the status change, host-anchored link
validation at both layers, and the retirement — without data loss — of the
per-tier `reward_tiers.telegram_link` from 0009.

ADR-018 records the founder moderation-feedback and resubmission design:
sourcing the admin's decision from the existing `campaign_status` notification
rather than adding a `rejection_reason` column, resubmitting via the
`draft→submitted` transition `enforce_campaign_status_by_owner` already
permits rather than a new RPC, treating a zero-row owner-scoped UPDATE as an
error (PostgREST reports it as success), the role-split scoping of Phase 5,
and the deliberate non-changes (no migration, payment surfaces untouched,
admin platform-fee card and supporter reservation-update left to their own
PRs). ADR-017 records the server-side route-protection helpers
(`requireUser`/`requireActiveUser`/`requireFounder`/`requireSupporter`/
`requireAdmin`), converting the three role layouts to Server Components that
call them before rendering, the decision to keep every existing client-side
shell check as defense-in-depth rather than remove any, aligning
`AdminShell`'s suspended handling with the founder/supporter pattern, and
moving the suspended account's actual sign-out to `/login`'s arrival handler
(a Server Component cannot mutate cookies during render). ADR-010 records
canonical active-role helpers, founder-owned campaign writes,
supporter-owned reservation writes, KYC/admin/AAL2 rules, notification and
Storage mutation boundaries, and the rollout preflight posture. ADR-011 records
revoking (rather than redesigning) `create_pledge` and `create_xazna_invoice`,
and the reasoning for leaving `xazna_apply_payment` and admin-only settlement
RPCs untouched. ADR-012 records the Storage bucket/path/role matrix, the
extension-validation fix, and why object-to-campaign linkage and private
delivery stay explicitly deferred rather than attempted in PR 1E. ADR-013
records the `create_campaign_v1` contract (input/output schema, error
taxonomy, transaction contents, ownership checks, compatibility plan) and two
deliberate non-additions: direct campaign/child INSERT grants stay reachable
(still needed by the out-of-scope edit flow), and no new founder-action audit
table was introduced. ADR-014 records the `update_campaign_v1` contract,
reusing `campaigns.updated_at` as the optimistic-concurrency token instead of
a new version column, and finally implementing ADR-006's economic-term lock
(previously accepted but unenforced). ADR-015 records the Asia/Tashkent
deadline conversion, the canonical `is_campaign_open` predicate, the
(unchanged) transition matrix, and the decision not to build a new
founder-facing resubmit RPC/UI or founder-action audit trail in this PR.
ADR-016 records the full reservation-lifecycle contract (create/update/
cancel, duplicate policy, amount limits, snapshot fields, state matrix,
visibility, error taxonomy) as verified against the existing implementation,
and the decision not to build `expired`/`converted` reservation states
without campaign-level settlement automation to drive them.

## Known limitations

- **Demo data was deliberately edited on 2026-08-08 and is not organic.** The
  seed's hardcoded deadlines had all expired (the newest was 2026-07-25), so
  `is_campaign_open()` was false for **all 8 campaigns**, every
  `campaign_interest_stats` row read 0, and the supporter journey could not be
  exercised at all — nothing was reservable. To make the MVP demonstrable:
  - `greenmobility` and `quantumsecure` deadlines were moved to
    `2026-10-07T19:00:00+00:00` via a service-role UPDATE (the value came from
    the database's own `campaign_deadline_from_date('2026-10-07')`, so it is
    canonical Asia/Tashkent form). Original values, for rollback:
    `greenmobility` `2026-07-25T19:00:00+00:00`, `quantumsecure`
    `2026-07-10T19:00:00+00:00`. A service-role write was required because
    `update_campaign_v1`'s economic-term lock correctly forbids changing a
    deadline outside `draft`.
  - two real reservations were created as `investor@example.com` through
    `create_reservation` under that user's own session (not service-role, so
    every role/status/deadline/tier/amount check genuinely passed):
    `RSV-4E70D317F5` (quantumsecure, 600 000, tier "Password Vault") and
    `RSV-90E10DC595` (greenmobility, 500 000, custom amount).
  - the pre-existing 6 reservations are all `cancelled` leftovers from earlier
    verification scripts and contribute nothing to any aggregate.
    **The root cause is unfixed:** `mock/*.json` still hardcodes absolute
    deadlines, so the dataset will decay again. Making them relative to seed time
    remains the pending cleanup `CLAUDE.md` has flagged for a while.
- **The demo founder accounts for reservation data are not `founder2`.**
  `greenmobility` is owned by `david.kim@1fund.dev` and `quantumsecure` by
  `james.park@1fund.dev` (both `password123`). `founder2@example.com` owns only
  an `ended` campaign and the `step11-moderation-check` draft, so it shows no
  supporter interest. Note also that neither David Kim nor James Park is
  `identity_verified`, and `admin_set_campaign_status` requires a verified owner
  to approve — so a new campaign demo should use a verified founder such as
  `founder2@example.com`.
- **A leftover test account is visible in admin.**
  `regression.founder.yb1af@1fund.dev`, created by an earlier database-test run.
  Harmless but appears in `/admin/users`.
- **A temporary fixture campaign is still present in linked DEV.** Slug
  `step11-moderation-check`, owned by `founder2@example.com`, currently in
  `draft` with one reward tier and 2–3 `campaign_status` notifications. It was
  created to verify the moderation/resubmit cycle live; the cleanup delete was
  not authorized in-session, so it remains. It is **not** publicly visible
  (draft campaigns are private per 0029), but it will appear in founder2's
  project list. Remove with a service-role delete of its notifications, reward
  tiers, then the campaign row.
- **No E2E coverage for the founder moderation/resubmit surfaces.** They
  require an authenticated founder session with a `draft` campaign, which the
  dummy-Supabase CI environment cannot produce. Covered instead by the
  `resubmitCampaign` unit tests plus one-time live verification against DEV.
  Same authenticated-harness gap already tracked for Phase 7.
- ~~**Supporter reservation _update_ remains undiscoverable in the UI.**~~
  Closed 2026-08-09 (Phase 2 slices PR): the campaign page shows the viewer's
  active reservation with Update/Cancel, the modal reframes as an update, and
  history offers an Update action.
- ~~**`/admin/settings` platform-fee editor is live and ungated.**~~ Closed
  2026-08-09: hidden behind `PAYMENTS_ENABLED` with the other payment
  surfaces. (The `admin_update_setting` RPC itself remains admin-callable at
  the DB level — an authorized-admin surface, not a security boundary gap.)
- **Server-side route protection is UX/defense-in-depth, not a new
  authorization boundary.** PostgreSQL RLS and the SECURITY DEFINER RPCs are
  unchanged and remain the final authority (ADR-002); a caller that bypasses
  the Next.js app entirely (direct Data API/RPC calls) is governed exactly as
  before this PR.
- **Client-side shell checks were kept, not removed.** `FounderShell`/
  `SupporterShell`/`AdminShell` still independently re-verify session/role/
  status; this is deliberate (Next.js does not guarantee the server layout
  re-runs on every client-side `<Link>` navigation within a segment) but does
  mean the same check now runs twice on a fresh page load.
- **No dedicated authenticated-session e2e harness exists yet.** CI's e2e
  suite builds against a dummy Supabase project (no real sessions are
  possible there), so wrong-role/suspended/correct-role-render coverage for
  Phase 4 lives in `tests/unit/require-role.test.ts` (mocked SSR client) plus
  a one-time live/manual verification against the linked DEV project — not a
  repeatable, CI-enforced authenticated e2e test. Building that harness is
  still tracked as Phase 7 work (`STATUS.md`'s prior "Authenticated-session
  coverage needs DB fixtures" note, carried forward from Step 3).
- **Deployment is DEV-only.** Staging and production still require the reviewed
  `0027`–`0036` migration chain before these boundaries are live there
  (unchanged this PR — no new migration).
- **No platform-wide minimum for a custom (no-tier) reservation amount.**
  Only `> 0` is enforced server-side beyond the general sanity cap; a tier
  selection raises the floor to that tier's price. No product minimum has
  ever been specified — not a gap introduced or found this PR, just
  confirmed absent (ADR-016).
- **`expired`/`converted` reservation states remain unimplemented.**
  Mentioned only in the roadmap document, never built. Building them without
  campaign-level settlement automation (itself deferred, ADR-001/ADR-015)
  would be a half-finished lifecycle nobody can drive end to end — a
  deliberate non-decision (ADR-016), not an oversight.
- **Direct `campaigns`/`campaign_milestones`/`team_members` write grants are
  now unused by any app code path, but still reachable.**
  `create_campaign_v1`/`update_campaign_v1` are the only app-code writers of
  those three tables (confirmed by an audit of every `.from("campaigns"|
"team_members"|"campaign_milestones")` call site — the remaining ones are
  all `.select()`). A direct Data API call bypassing both RPCs can still
  insert/update those tables (RLS-safe per-row, but with none of the RPCs'
  validation, atomicity, economic-term lock, or deadline conversion) —
  unchanged from before PR 2A and a deliberate non-decision (ADR-013/
  ADR-014), not an oversight. Revoking those now-dead grants is a candidate
  for a future, explicitly-scoped PR. `reward_tiers` direct writes remain
  genuinely needed (the Rewards tab still owns tier editing) and are
  unaffected.
- **No founder-action audit trail exists.** Campaign creation/editing/status
  transitions are traceable only via the row's own `owner_id`/`created_at`/
  `updated_at`; this repo's only audit log (`admin_audit_log`) is
  admin-action-scoped by design (ADR-013, reaffirmed ADR-015).
- **No founder-facing "submit for review"/resubmit UI exists.** The
  `draft→submitted` transition is already legal at the database level
  (existing trigger + RLS, unchanged) but no app code calls it — a founder
  sent back to draft currently has no in-app way to resubmit. Confirmed by a
  repo-wide audit, not assumed. Deliberately deferred (ADR-015) as a new
  frontend feature, not database hardening.
- **Historical backfill uses the best values available at rollout time.** DEV's
  6 existing reservations all belong to active campaigns, so no private edited
  label was frozen there. Before staging/production rollout, audit any existing
  reservation attached to a cancelled or previously edited campaign; original
  terms that were never stored cannot be reconstructed by `0030`.
- **Known public Storage URLs remain directly fetchable (confirmed, not just
  assumed).** `0029` gates discovery of a URL through the campaign row;
  `storage-hardening.test.ts` proves live against DEV that an anonymous caller
  cannot list any bucket (RLS-filtered to empty) and that object names are
  cryptographically random, so a URL cannot be enumerated — but a URL already
  captured while public remains directly fetchable after takedown (proven, not
  just documented, in the same test). Object-to-campaign linkage and moving
  the public buckets to signed-URL private delivery remain deliberately
  deferred (ADR-012) — both are a media/delivery redesign, explicitly out of
  `06-storage-hardening.md`'s scope.
- **`create_xazna_invoice` is revoked, not fixed.** It never gained the
  `is_supporter()` check `create_reservation` has; Step 4 closed the RPC
  entirely rather than adding that check, since re-enabling any payment path is
  explicitly deferred to the future payment-phase program (ADR-001, ADR-011).
- **Admin-only settlement/payout/refund RPCs are unchanged.** They stay
  `is_admin()`-gated and were out of scope for Step 4; a campaign reaching
  `successful` and running `admin_settle_campaign` is not covered by an
  automated test in this PR.
- **`campaign_stats` (pledge-derived) is untouched but unread.** No live
  surface queries it; confirmed by audit, not by removing the view. It stays
  structurally inert until a future payment program needs it.
- **KYC metadata does not prove the Storage object exists.** Submission still
  requires a metadata row, but object-existence/provider lifecycle hardening is
  a later KYC/operations concern.
- **Complete reservation term snapshots and settlement remain their own
  roadmap steps.** Campaign create/update, the economic-term lock, deadline
  normalization, and open-campaign enforcement are all done (Phase 2, PR
  2A–2C). Settlement (active→successful/ended) stays payment-phase territory
  (ADR-001) — an expired-but-active campaign is now correctly blocked from
  new reservations, but nothing yet transitions it out of `active`.
- **Immediate takedowns trade cache efficiency for freshness.** Landing,
  campaign detail, and sitemap routes render dynamically until an audited
  on-demand invalidation design replaces that posture.
- **Database tests are local and Docker-backed.** The safe runner refuses hosted
  URLs and recreates only the historical grants needed to make the old exposure
  reproducible on a modern local Supabase stack. A CI database job remains
  Phase 7 work.
- **Secret scanning was not available locally.** The eventual pull request must
  run the existing gitleaks working-tree and history jobs.
- **CI is enforced on pull requests, not on the owner's direct pushes.**
  Branch protection landed 2026-08-10 with `enforce_admins: false` — see
  Blockers for the rationale and the one-command flip to strict.
- **Dependency scanning remains non-blocking** until the Phase 7 CI work.

## Current task

None in progress. Release-plan Phases 2–5 are merged and deployed
(`9560671` on `main`). `codex/phase-6-launch-copy` (finance-copy audit,
checklist evidence pass, e2e port override) is implemented and verified
but **not yet merged** — merging auto-deploys production, and the owner
controls that window.

## Next task

Complete release-plan Phase 6 (owner side), then Phase 7 — content,
private beta, launch:

- **Owner env contract** (each is an _(owner)_ item in
  `06-launch-checklist.md`): Resend SMTP in the Supabase dashboard
  (signup breaks on built-in SMTP after a couple of emails), Turnstile
  site+secret keys, Sentry DSNs, `NEXT_PUBLIC_ADMIN_MFA_REQUIRED=true`,
  plus the still-pending Phase 1 actions — the Vercel env switch to
  `.env.prod-credentials`, dev JWT rotation after the switch, prod admin
  registration + promotion, and the Telegram-channel backfill for the two
  pre-0037 active campaigns. (Supabase Pro + the backup-restore drill:
  **done 2026-08-09**. GitHub Pro + required checks on `main`: **done
  2026-08-10**, which also uncovered and fixed 9 days of red CI.)
- **External:** lawyer review of the legal pages (fold the privacy/KYC
  copy-accuracy check into it).
- **Engineering (from the checklist's _(open)_ items, schedulable
  anytime):** mobile QA, dialog-focus/keyboard/reduced-motion/color
  audits, central URL validation for founder-supplied links (review #20),
  storage-backup note, rollback rehearsal, incident runbooks, staging
  decision.
- **Phase 7:** line up 3–5 real founder campaigns, run the §14 beta, get
  §15 sign-offs, launch.

## Blockers

**Every `active` campaign still has no Telegram channel, so no join button
renders — owner action, cannot be automated.** The rollout's step 4 is the one
item still open. `admin_set_campaign_status` only enforces a channel on a
_transition_ to `active`, so the two campaigns that were already active
(`greenmobility`, `quantumsecure`) have no `campaign_telegram_channels` row.
The founder banner and supporter section correctly render nothing rather than
erroring, but the feature is invisible until an admin acts.

This is deliberately **not** backfilled and must not be: a real Telegram
channel has to exist before its invite link means anything, and inventing a
syntactically valid `https://t.me/…` value would pass the CHECK constraint
while producing a join button that leads nowhere — worse than no button. For
each campaign, create the channel by hand, then call
`admin_set_campaign_telegram(<campaign_id>, '<invite link>')` from an admin
session (or paste the link into the approval modal for campaigns approved from
now on).

**Credential rotation — partially closed 2026-08-09.** Required because
`.env.local` left the trusted channel inside a hand-made ZIP. Git history is
clean, so no history rewrite is needed.

- `SUPABASE_DB_PASSWORD` (dev project) — **ROTATED 2026-08-09** via the
  Management API; `.env.local` updated and verified.
- `SUPABASE_SERVICE_ROLE_KEY` (dev project) — **still open, deliberately
  sequenced**: rotate from the dashboard immediately **after** Vercel
  production switches to the new prod project, because the live site still
  runs on this key until then. Production itself now uses freshly minted,
  never-exposed keys (`.env.prod-credentials`).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (dev) — public by design; rotates with the
  JWT secret above; sessions invalidated are dev-only after the switch.
- `.vercel/project.json` `projectId`/`orgId` — identifiers, not credentials. No action.
- Xazna / Resend / PostHog / Sentry — were **not** present in `.env.local`. Nothing exposed.

Procedure and blast-radius table: `docs/PRODUCTION-RUNBOOK.md` §9 (updated with
the 2026-08-09 status).

**~~Branch protection unavailable~~ — CLOSED 2026-08-10.** The owner bought
GitHub Pro; the branch-protection REST call that used to answer
`403 "Upgrade to GitHub Pro…"` now succeeds. `main` requires `ci`,
`secret-scan`, and `e2e-smoke`, and blocks force-pushes and branch deletion.

**Deliberate caveat:** `enforce_admins: false`. The gate binds pull requests
and any future collaborator; the solo owner can still push directly to `main`.
This preserves the current docs-straight-to-main workflow and an emergency
hotfix path. Flipping it to strict (`PUT …/branches/main/protection/enforce_admins`)
makes every change — including a docs typo — require a PR and a green CI run;
that is an owner workflow decision, not an engineering blocker.

**What closing this blocker immediately exposed:** `main` had been RED since
`14ab377` (2026-08-08) — 15 consecutive failing CI runs across `main` and
five Dependabot branches, none noticed, because nothing enforced the result.
The cause was `secret-scan`: gitleaks' generic-api-key rule firing on three of
the ten `const PASSWORD = "<TestName>123"` fixture constants in
`tests/database/*.test.ts`. Verified false positives (throwaway users, and
every one of those files refuses to run against a non-loopback host), closed
in `650e66b` with a path+value-scoped allowlist — narrow enough that a real
credential pasted into a test file is still a finding. First green run since
2026-08-01: 31331431965. **This is a direct correction to the 2026-08-09
launch-checklist evidence pass**, which checked "Secret scan passes" on the
strength of the job existing rather than a run result; the box now cites the
run id. Five open Dependabot PRs failed for the same reason and should be
re-run now.

## Required status update format after each PR

```md
## Latest completed PR

- PR/branch:
- Commit:
- Date:
- Summary:

## Database state

- Latest migration:
- Migration applied locally:
- Migration applied staging:
- Generated types current: Yes/No

## Verification

- Typecheck:
- Lint:
- Format check:
- Message check:
- Unit tests:
- Database tests:
- Build:
- E2E:

## Decisions added

- ADR identifiers or None

## Known limitations

- ...

## Current task

- ...

## Next task

- ...

## Blockers

- ...
```

## Rules

- Keep only one implementation task marked current.
- Do not mark checks as passed unless executed.
- Keep blockers explicit.
- Update the latest migration after every schema PR.
- Link decisions rather than repeating long rationale.
