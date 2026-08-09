# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

1Fund — a reward-based, all-or-nothing crowdfunding platform (UZS currency; if a campaign misses its funding goal by the deadline, all pledges are refunded). **Next.js 16** (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4, with a **Supabase** backend (Postgres + Auth + Storage), hosted on **Vercel**. Three user roles are built — **founder** (campaign creator), **supporter** (pledger), and **admin** (platform back office under `/admin/*` — see **Admin area** below).

The app began as a frontend-only mock MVP (roadmap `docs/archive/PLAN.md`, milestones M0–M6 done) and has moved its runtime data and auth surfaces to Supabase (roadmap + execution log: `docs/archive/E2-PLAN.md`, and the schema-design notes in `supabase/migrations/0001_initial_schema.sql`). `mock/*.json` remains only as DEV seed input; runtime surfaces do not read it (see **Data layer** below).

**Production posture (July 2026): the NO-PAYMENT launch.** The platform launches without payment rails or live MyID: active supporter flows **reserve interest** (`campaign_reservations` + `create_reservation`/`cancel_reservation` RPCs, migrations `0021`/`0022`/`0031`) and do not collect money; founders pass **manual KYC** (real document upload to the private `kyc-documents` bucket, admin review); every legacy money surface (payment tabs, payout tracker, admin pledges/payouts/refunds, money analytics) is gated behind `constants/features.ts` `PAYMENTS_ENABLED` (build-time, `NEXT_PUBLIC_PAYMENTS_ENABLED`, default **off**). The database-level shutdown of legacy pledge/payment grants and RPCs, plus removal of remaining current-tense pledge/refund/fee copy in public/legal pages, is still the Step 4 launch blocker, so the frontend flag alone must not be treated as proof of financial integrity. All active displayed "raised"/supporter numbers come from the `campaign_interest_stats` view (reserved interest), not `campaign_stats`. Operator setup + self-hosted-Supabase(UZ)/backup/dashboard checklists live in **`docs/PRODUCTION-RUNBOOK.md`**; the full env contract is committed in **`.env.example`**.

## Commands

```bash
npm run dev          # dev server (http://localhost:3000)
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint (eslint-config-next + prettier compat)
npm run format       # prettier --write .
npm run format:check # prettier --check . (use in CI / before committing)
npm run check:messages   # validate i18n catalog parity (run after touching messages/)
npm run test:db      # disposable local Supabase reset + database boundary suite (Docker required)
npm run seed         # node --env-file=.env.local scripts/seed.mjs — (re)seed Supabase from mock JSON (guarded: refuses non-dev refs / NODE_ENV=production without an explicit SEED_ALLOW_DESTRUCTIVE token)
npm run gen:types    # regenerate types/database.types.ts from the linked Supabase project
npm run archive      # node scripts/archive.mjs — safe source zip into dist/ (git archive + sensitive-path assertion; refuses a dirty tree)
node --env-file=.env.local scripts/verify-reservations.mjs   # live end-to-end check of the reservation slice (RPCs, RLS, upsert, cancel)
node --env-file=.env.local scripts/verify-xazna.mjs          # live check of the Xazna payment slice (invoice RLS + every xazna_apply_payment idempotency branch)
```

CI (`.github/workflows/ci.yml`) runs `tsc --noEmit` + `lint` + `format:check` + `check:messages` + `build` on push/PR to main (build works with dummy public Supabase env — DB reads short-circuit), plus a **`secret-scan`** job (pinned gitleaks binary over the working tree _and_ the full commit history, `--redact`) and the `e2e-smoke` job.

Tests: `npm test` runs **vitest** (`tests/unit`, pure-logic units: password policy, amount parsing, formatting, video-embed host anchoring, verification provider, Xazna amount/RPC/checkout-URL) and `npm run test:e2e` runs **Playwright smoke tests** (`tests/e2e`, against `npm run start`; dummy-env-safe). `npm run test:db` recreates a loopback-only local Supabase stack and currently runs 3 files / 41 database tests, including role/status/ownership and real TOTP AAL2 paths; it requires Docker and stops the disposable stack afterward. Unit and E2E suites run in CI; the database suite remains a required local slice gate until the Phase 7 CI job exists. Full per-slice verification remains: `tsc --noEmit` + `lint` + `format:check` + `check:messages` + `build` + tests, plus a live read-only verification against the seeded DEV database.

**Package manager: `yarn.lock` (Yarn Classic 1.x) is authoritative**, pinned via `package.json` `"packageManager": "yarn@1.22.22"`. Install with `yarn install --frozen-lockfile`. The `npm run …` scripts are runner-agnostic, but **never `npm install`/`pnpm install`** — a competing lockfile forks resolution (`package-lock.json`/`pnpm-lock.yaml`/`bun.lockb` are gitignored to catch this).

**Line endings are repo-owned:** `.gitattributes` sets `* text=auto eol=lf`, which overrides any local `core.autocrlf`. `format:check` enforces it. Never hand-zip the repo to share source — use `npm run archive` (see **Repository hygiene** in `README.md`).

## Data layer (Supabase)

The old mock layer (direct `mock/*.json` imports, `fs`-writing `app/api/mock/**` routes, base64 `localStorage` auth) has been replaced. The one server API route is the dormant, feature/config-gated Xazna callback at `app/api/payments/xazna/route.ts`; other data paths use Supabase services or hooks.

### Clients (`utils/supabase/*`)

Pick the client by execution context:

- **`client.ts`** — `createClient()`, browser/Client Component, public **anon** key. The common case for `"use client"` hooks/services.
- **`server.ts`** — Server Component / Route Handler / Server Action, cookie-aware.
- **`public.ts`** — cookie-less anon client for **public, cacheable server reads** (e.g. the public campaign page).
- **`admin.ts`** — **service-role, bypasses RLS. SERVER-ONLY**; used by the Xazna callback route for trusted settlement operations. Never import it into client code. `scripts/seed.mjs` builds a separate service-role client inline.
- **`middleware.ts`** — `updateSession()` used by `proxy.ts`.

### Auth (server-enforced)

`services/auth-service.ts` wraps `supabase.auth.signInWithPassword` / `signUp` / `signOut` / `changePassword`. `login`/`register` call it and read `role` from the `profiles` table to route (admin → `/admin/dashboard`); `signIn` refuses **suspended** accounts (`profiles.status`) and the shells sign them out (`/login?suspended=1`). Session lives in Supabase auth **cookies**, not `localStorage`. **`proxy.ts`** (Next 16's renamed middleware) runs `updateSession` to refresh the session cookie and redirect unauthenticated `/founder/*` + `/supporter/*` + `/admin/*` requests to `/login`; each `*Shell` additionally checks the live session + `profiles.role` client-side. A `handle_new_user` trigger creates the `profiles` row from signup metadata (name + role) — the role is **whitelist-mapped** (`founder` stays, anything else → `supporter`): signup metadata can never mint an admin; admins are promoted only by a service-role UPDATE (the seed does this for the demo admin).

> **Gotcha:** email confirmation is **ON** in the linked project as of 2026-08-08 (`GET /auth/v1/settings` → `mailer_autoconfirm: false`) — it used to auto-confirm, so older notes claiming registration logs in immediately are stale. Because SMTP is still Supabase's **built-in** sender (~2–4 messages/hour), signups fail with `email rate limit exceeded` after a couple of attempts; configure Resend before any multi-user testing (runbook §3). The code fully supports confirm-email-ON: password policy `utils/password.ts` (≥8 chars, upper+lower+digit, enforced in register/reset/change-password + auth-service), `/auth/confirm` (handles **both** the default PKCE `?code=` link via `exchangeCodeForSession` **and** `?token_hash=&type=` via `verifyOtp`), `/auth/reset` + `/forgot-password` (reset flow), and register's "check your email" state. `signUpUser` sets `emailRedirectTo` — required, or GoTrue silently substitutes the dashboard Site URL, which is how confirmation links ended up pointing at `localhost:3000`. Production must enable Confirm email + SMTP (Resend) in the Supabase dashboard — see the runbook. Admin MFA: `components/ui/admin-mfa-gate.tsx` enforces TOTP/AAL2 in `AdminShell` when `NEXT_PUBLIC_ADMIN_MFA_REQUIRED=true` (off in dev). Since `0031`, `is_admin()` also denies AAL1 after a verified factor exists and always denies suspended admins; the no-factor enrollment state remains conditionally eligible. Admin host isolation: when `NEXT_PUBLIC_ADMIN_URL` is set, `proxy.ts` 404s `/admin/*` on any other host and pins the admin host to admin+auth routes (off when unset). Security headers (CSP/HSTS/etc.) live in `next.config.ts`.

### Admin area (A1–A6, migrations `0013`–`0020`)

The platform back office lives at **`app/admin/*`** (dashboard, users, kyc, campaigns + `[slug]`, testimonials, settings, pledges, payouts, refunds, analytics, announcements, audit), mirroring the founder/supporter patterns exactly (`AdminShell`, `constants/admin-nav.ts`, `admin-*.json` fragments, feature folders, `services/admin-*.ts`).

- **Authorization is DB-enforced on the anon key** — the admin UI never touches the service-role key. `is_admin()` is SECURITY DEFINER and requires `profiles.role='admin'`, `status='active'`, and—once any verified MFA factor exists—an AAL2 JWT; the no-factor enrollment state remains conditionally eligible. It gates permissive `*_admin_read` SELECT policies on the locked tables and every `admin_*` RPC (`raise 'forbidden'` otherwise). All privileged writes are SECURITY DEFINER RPCs that append to **`admin_audit_log`** (admin-read-only; no client write policy): `admin_review_kyc`, `admin_set_user_status`, `admin_set_campaign_status`, `admin_update_setting`, `admin_delete_campaign_update`, `admin_settle_campaign`, `admin_advance_payout`, `admin_initiate_refund`, `admin_complete_refund`, `admin_set_pledge_fulfillment`, `admin_broadcast_notification`, plus read-only analytics RPCs (`admin_analytics_*`) and `admin_user_emails` (emails live in `auth.users`). Only testimonials curation is a plain-RLS admin write (`testimonials_admin_all`).
- **Escalation is closed two ways** (0014): `handle_new_user` whitelist-maps the signup role, and column-level grants on `profiles` block client updates to `role` / `status` / `identity_verified` (**gotcha:** a new user-editable profile column needs an explicit `grant update (col)` — see 0014).
- **The campaign review gate is ON** (`platform_settings.review_gate_enabled`, admin-editable at `/admin/settings`): `createCampaign` inserts as `submitted`; admins approve from `/admin/campaigns` (queue tab). A `trg_campaigns_status_guard` trigger stops owners from self-approving; supporter browse + the public campaign page filter to `active/successful/ended`. Moderation transitions live in `admin_set_campaign_status` (submitted→active/draft, active→cancelled, cancelled→active); settlement transitions only via `admin_settle_campaign` (goal met → `successful` + payout at the `platform_settings.platform_fee_rate` **7%**; missed → `ended` + full refunds per pledge; mirrors the future E3 `settle_due_campaigns` semantics).
- **Suspension bites** (standardized in 0031): `profiles.status='suspended'` blocks protected campaign/content, reservation, KYC, notification, Storage, and admin writes at the database boundary, in addition to login and shell checks.
- **Demo admin:** `admin@example.com` / `password123` (seed creates it as supporter and promotes via service role — the only sanctioned promotion path).

### Schema, RLS, and the stored-vs-derived rule

The schema is in **`supabase/migrations/0001_initial_schema.sql`** — 16 tables (identity / campaigns / money / engagement; the in-app messaging tables `conversations`/`messages` were later dropped in `0010`) + enums + `updated_at` triggers + **RLS on every table** + a `campaign_stats` view. `types/database.types.ts` is **generated** (`npm run gen:types`) — never hand-edit it; regenerate after a migration that changes the schema or adds an RPC.

**Derived values are NEVER stored** — they come from views/queries: `funds_raised` / `backers_count` / `progress` (the `campaign_stats` view), `minimum_contribution` = MIN(tier), `reward_slots_left` = `quantity_limit − slots_taken`, `days_left`, and the `active/successful/ended` display state (only `draft/submitted/cancelled/...` lifecycle is stored).

**RLS is the access-control source of truth, and a missing policy fails silently** — a client write to a table with no matching `insert`/`update` policy is rejected with no error in some paths (this is intentional for read-only tables like `kyc_verifications` and `transactions`). When a write needs logic RLS can't express, it goes through a **`SECURITY DEFINER` RPC**:

- **Legacy / Step 4 blocker — `create_pledge`** (`0002`) atomically matches a tier, claims a slot, inserts a pledge, and returns a server `txn_ref`. Its ordinary-client execution path has not yet been revoked; it is not an MVP API and must be disabled with the other legacy finance paths before launch.
- **`submit_kyc`** (`0004`, hardened in `0021`/`0022`/`0031`) — submit-only KYC upsert for the active founder/supporter owner (sets `documents_submitted` + `submitted_at`; opens a `pending` request on first submit / re-opens a `rejected` one, never downgrades a verified row); **can never self-verify** (verifier-controlled flags stay untouched). It **refuses until at least one `kyc_documents` row exists** (real uploads via `services/kyc-document-service.ts` → private `kyc-documents` bucket, active owner-folder paths, insert policy pins `status='pending'`/`reviewed_*` null); `admin_review_kyc` stamps the profile's pending documents and appends a `'manual'` row to `verification_provider_events`.
- **`create_reservation` / `cancel_reservation`** (`0021`/`0022`/`0031`) — the no-payment launch write path for active supporters only: one ACTIVE reservation per (campaign, supporter) (partial unique index; re-reserve refreshes amount/tier in place keeping the `reservation_ref`), owner-can't-reserve-own-campaign, amount sanity cap, note ≤500 chars. Aggregates surface via the **`campaign_interest_stats`** view (reserved_interest_amount, reservers_count) — the app's displayed "raised" numbers. `admin_set_campaign_status` (redefined in `0031`) additionally requires an active, identity-verified founder owner before any transition to `active`. Live verification script: `scripts/verify-reservations.mjs`.
- **`0028`** removed public reads of the base `profiles` table. Public founder attribution uses the exact-field `public_profiles` projection; reservation supporter names and the landing supporter count use separately scoped projections/RPCs.
- **`0029`** enforces campaign lifecycle visibility in PostgreSQL: `active`/`successful`/`ended` are public; an owner can read every state of their own campaign; `is_admin()` can read every state. Reward tiers, updates, milestones, team members, and reservation-interest aggregates inherit that rule. `reward_tiers.telegram_link` is excluded from browser base-table SELECT and is exposed only through owner/admin or matching-reservation projections. Supporter reservation history uses `supporter_reservation_display`, which preserves only minimal campaign/tier labels after a takedown. Public landing, detail, and sitemap routes render dynamically so cancelled content is not retained in ISR. Known public Storage URLs are hardened separately in the storage roadmap task.
- **`0030`** makes the relationship-scoped reservation display immutable: campaign/tier labels are captured at reservation time and refresh only when the supporter explicitly re-reserves. Later private edits and tier deletion cannot rewrite the historical display, and a campaign with reservation history cannot be physically deleted. This is intentionally a narrow presentation snapshot; the complete economic-term snapshot/versioning work remains in the reservation-hardening phase.
- **`0031`** standardizes `is_active_user()` / `is_founder()` / `is_supporter()` / `is_admin()` and `owns_campaign()`. Campaign and child writes require the active owning founder; reservation writes require the active owning supporter; KYC accepts only the active founder/supporter owner; notification updates expose only `read`; and campaign-media/avatar mutations combine active-role and UID-folder checks. Admins must be active and, once a verified factor exists, use AAL2; a no-factor admin remains eligible for enrollment compatibility. The rollout aborts rather than rewriting any campaign owned by a non-founder or reservation owned by a non-supporter. Legacy finance is deliberately unchanged for the next roadmap task.
- **`0010`** removed the in-app messaging feature — dropped the `conversations`/`messages` tables and their RLS policies (`0001`'s `conv_read`/`msg_*`, `0003`'s `conv_insert`/`msg_update`). Creator↔backer contact now happens in per-reward Telegram groups (`reward_tiers.telegram_link`, added in `0009`).
- **`0012`/`0016`** added the app's **first Storage bucket** — public `campaign-videos` (50 MiB cap, MP4/WebM/OGG only) with owner-folder (`<auth.uid()>/…`) policies on `storage.objects`; `0031` additionally requires an active founder for mutations. Select is owner-scoped (public-URL playback bypasses RLS, so no anon select is needed). Founder video upload (`services/campaign-video-service.ts`) lands the file's public URL in `campaigns.video_url`. The silent-RLS-fail gotcha applies to `storage.objects` too. Known public URLs, object-to-campaign linkage, and quota remain the dedicated Storage-hardening task.
- **`0025`/`0026`** added the **Xazna payment path** (E3, not live). `0025` registers the `xazna` payment gateway (its own migration — Postgres cannot USE an enum value in the transaction that adds it). `0026` adds `xazna_invoices` (invoice ref, `amount_minor` **in tiyin as an integer**, status, `xazna_transaction_id`, `pledge_id`), the ordinary-client `create_xazna_invoice` RPC, and `xazna_apply_payment` — a service-role-only SECURITY DEFINER function that settles a `pay` callback under `SELECT … FOR UPDATE` and returns `paid`/`duplicate`/`conflict`/`mismatch`/`not_found`/`cancelled`/`expired`, so a retried bank callback can never double-charge. Unlike `create_reservation` after `0031`, the invoice RPC does not enforce supporter role; this is a legacy Step 4 gap and the RPC must be disabled for the reservation MVP. On success the dormant settlement path creates canonical `pledges` + `transactions` rows. Client code is read-only on `xazna_invoices` (no insert/update policy by design). App side: `services/xazna/*` (server-only), the bank-facing `app/api/payments/xazna/route.ts`, the review page `app/supporter/projects/[id]/checkout/`, and the return page `app/supporter/payments/return/`. **Read `docs/XAZNA-INTEGRATION.md` before touching any of it** — it records what the bank actually documented, the amount-unit ambiguity (checkout=sums vs callbacks=tiyin, both env-configurable), and the 13 open questions blocking go-live. Live check: `node --env-file=.env.local scripts/verify-xazna.mjs`.
- **`0024`** added the **image buckets**, mirroring the video-bucket pattern: public `campaign-images` (5 MiB cap, JPEG/PNG/WebP — campaign gallery images persisted to `campaigns.image_urls` and team photos to `team_members.image_url`) and public `avatars` (2 MiB cap — profile pictures persisted to `profiles.avatar_url`). `0031` requires an active founder in their own folder for campaign-image mutations and an active profile owner for avatar mutations. Client side: `services/image-upload-service.ts` (validate/upload/best-effort cleanup), the shared `app/founder/projects/_components/campaign-images-input.tsx` gallery field (create + edit forms, max 6 images), and `components/ui/avatar-upload.tsx` (both profile edit modals; i18n under `common.avatarUpload`). This replaced the last simulated uploads (the "Mock upload" image toast and base64-data-URL team photos).

Migration workflow: write `supabase/migrations/000N_*.sql` → `npx supabase db push` → `npm run gen:types` (if types changed) → `npm run seed` if the change needs reseeding.

### The swap point + what's still mock

The codebase concentrates data access so the mock→Supabase swap is one-file-per-feature:

- **`services/*`** — shared, cross-role logic: `auth`, `campaign`, `campaign-video` (Storage upload/cleanup), `pledge`, `profile`, `kyc`, `notifications`, `project-updates`, `reward-tiers`.
- **Per-feature `_hooks/use-*-data.ts`** — supporter-only/read-only fetches done inline in the feature hook (e.g. `use-rewards-data.ts`); global hooks `hooks/use-{notifications,kyc,currency,time-ago}.ts`.

**No runtime surface reads mock JSON anymore** (post no-payment launch): the landing page + sitemap + JSON-LD are live (`app/_data/landing.ts`, dynamically rendered for immediate campaign takedowns); the supporter detail resolver (`useSupporterCampaign`) is fully DB-backed (the old hybrid slug↔mock-id bridge is gone); the standalone founder analytics page redirects to the dashboard; and support-history detail reads real reservation rows. Its dormant `TXN-…` payment branch is explicitly blocked while `PAYMENTS_ENABLED` is false and must receive its own relationship-safe snapshot/projection before payments ship. The former orphans (`use-campaign-updates-feed.ts`, `use-analytics-data.ts`, `profile-picture-upload.tsx`) have been deleted — **`app/founder/analytics/_hooks/use-chart-options.ts` is imported by live charts across the app; never delete that folder wholesale.**

The `mock/*.json` files therefore now serve one purpose at runtime-adjacent level: the **seed source** for `scripts/seed.mjs` (dev/demo data only — production is never seeded).

### Seed + env

`scripts/seed.mjs` (`npm run seed`) is idempotent — it clears the app tables and re-inserts from the mock JSON (real auth users via the admin client, merged campaigns + tiers + milestones + team, slotsLeft→slots_taken, a representative pledge set, notifications, KYC rows). **All seeded users share the password `password123`.** Demo accounts: `founder2@example.com` (Sarah Chen, owns EcoTech), `investor@example.com` (Michael Roberts — the one backer with pledges/verified KYC), `founder@example.com` (Alex Thompson), `investor2@example.com` (Emily Johnson), `admin@example.com` (Platform Admin — promoted to `role='admin'` by the seed's service-role UPDATE).

> **Note — seed deadlines are seed-relative (fixed in the Phase 5 cleanup):** `scripts/seed.mjs` ignores the mock JSON's absolute deadlines and assigns per-campaign offsets from the seed moment (4 open with varied urgency, 3 closed), in the canonical Asia/Tashkent form from migration 0036 — the demo dataset no longer decays between reseeds. Settlement tests still create their own fixtures.

Secrets live in the **gitignored `.env.local`**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only), `SUPABASE_DB_PASSWORD` (for `db push`). The repo is CLI-linked to the Supabase project (`npx supabase`).

## Architecture

### Role-based App Router layout

Routes live under `app/<role>/<feature>/`. Each role has a client `layout.tsx` that conditionally wraps "protected" routes in a `*Shell` component (`components/ui/<role>-shell.tsx`) providing the header + sidebar grid and the client-side session/role check. Public pages (landing `app/page.tsx`, `login`, `register`, legal pages, the public `campaigns/[id]` page — whose `[id]` segment carries the campaign slug) render without a shell.

### The canonical feature folder pattern

Every non-trivial page follows this structure (read `app/founder/analytics/ARCHITECTURE.md` for the full rationale — it's the reference for the whole app):

```
app/<role>/<feature>/
  page.tsx          # orchestration/composition ONLY — no business logic
  _components/       # page-specific UI; re-exported via _components/index.ts (barrel)
  _hooks/            # page-specific state & data hooks (the Supabase swap point)
  _types/            # page-specific TypeScript types
  _constants/        # page-specific constants (when present)
  _utils/            # feature-private helpers shared by sibling pages (when present)
```

`_`-prefixed folders are private to the feature (Next.js excludes them from routing). Promote code to the global `components/`, `hooks/`, `utils/`, `constants/`, `services/` **only when actually reused** across features — don't pre-abstract.

### Theming

Pure CSS variables defined in `app/globals.css` (`--background`, `--foreground`, `--surface`, `--muted`, `--border`, `--accent`, …) exposed to Tailwind v4 as color tokens via `@theme inline` (`--color-*`), which generates token utilities. **Prefer token utilities** — `bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `border-border`, `bg-accent` — over the older arbitrary-value form (`bg-[var(--surface)]`, `text-[var(--muted)]`). A June 2026 migration converted most of the codebase to token utilities; some old-form classes remain (both forms resolve to the same vars — migrate them opportunistically when touching a file). Theme is a single light scheme (dark mode was removed — see commit "simplify theme management").

### Internationalization (i18n)

`next-intl` (v4) **without** URL-based locale routing — routes stay role-based, pages stay statically rendered, and there is no `[locale]` segment. Three locales: **EN (source of truth), UZ (Latin script), RU**. The **default locale is UZ** (`DEFAULT_LOCALE` in `messages/index.ts`; static HTML + `<html lang>` render Uzbek, a stored EN/RU choice applies on hydration) — EN remains the catalog's source-of-truth/fallback locale.

- **Catalog:** `messages/{en,uz,ru}/<area>.json` — one JSON fragment per feature area (`landing`, `auth`, `shared`, `common`, `founder-*`, `supporter-*`, …). `messages/index.ts` imports every fragment and maps each file to a **top-level namespace** (`founder-project-detail.json` → `useTranslations("founderProjectDetail")`). When you add a fragment, register it in all three locale folders **and** in `messages/index.ts` (`buildCatalog` + the per-locale `buildCatalog({...})` calls). UZ/RU are **deep-merged over EN**, so any untranslated key falls back to English instead of throwing.
- **Provider:** `components/layout/locale-provider.tsx` wraps the app in `app/layout.tsx`. Locale lives in `localStorage` key `locale` (same client-only persistence pattern as the currency toggle), read via `useSyncExternalStore` so static HTML renders EN and the stored choice applies on hydration with no mismatch (known, accepted tradeoff: a brief EN flash for UZ/RU users on first paint — there is no server/cookie locale). `useLocaleSelection()` exposes `{locale, setLocale}`; `components/ui/language-toggle.tsx` is the UZ/RU/EN control (in the landing navbar + both shell headers).
- **Usage:** `const t = useTranslations("namespace")` then `t("key")`, `t("key", { arg })` (ICU args — formatting like `formatCurrency` stays in code, pass the formatted string in), `t("key", { count })` for ICU plurals, `t.rich("key", { tag })` for embedded markup. **Apostrophes in message values are typographic** (`’` U+2019; UZ uses `ʻ` U+02BB in `oʻ`/`gʻ`) — a straight `'` is an ICU escape char and breaks `{…}`/`#`.
- **What is NOT translated:** data content (campaign names, descriptions, tier names, user names — whether from the DB or mock), brand names (1Fund, Payme, Click, Telegram…), URLs, icon-name strings, and any value used in comparisons/filters/style-maps. Enum-ish labels rendered **from** data values (statuses, categories) keep the raw value and are translated **for display only** via an explicit key-map with raw fallback — see `STATUS_KEYS`/`CATEGORY_KEYS` patterns in e.g. `supporter/rewards/_components/reward-card.tsx`.
- **Validation:** `npm run check:messages` (`scripts/check-messages.mjs`) checks every non-EN locale against EN via a real `@formatjs` ICU parse — leaf-key parity, ICU argument/plural/select/tag parity, and straight-apostrophe hazards. Run it after touching any message file.
- **Known limits (pre-launch):** UZ + RU are **draft machine translations pending native review**; `toLocaleDateString("en-US", …)` calls and Chart.js `$`-prefixed formatters are not yet locale-aware; Supabase/GoTrue auth error strings surface in English.

### Display currency (supporter-only)

Supporters can view amounts in UZS (canonical) or an approximate USD. `hooks/use-currency.ts` (`useCurrency()` → `{currency, setCurrency, format}`) mirrors the locale hook: `useSyncExternalStore` on `localStorage` key `currency`, **no provider** (each consumer subscribes independently). `format(amountUZS)` always takes a canonical UZS amount and renders it in the active currency; USD converts at a fixed mock rate (`constants/currency.ts` `UZS_PER_USD`) and is prefixed `≈` to signal an estimate. `components/ui/currency-toggle.tsx` lives in the supporter header. Applied to **informational/portfolio** supporter amounts only — reservation intent/confirmation amounts, the CSV export, and all founder-side amounts stay canonical UZS by design. There is no live pledge modal or real checkout in the no-payment MVP. When you add a supporter money display, use `useCurrency().format` rather than importing `formatCurrency` directly.

### Other conventions

- **Path alias:** `@/*` maps to the repo root (e.g. `@/components/ui/...`, `@/services/...`, `@/utils/supabase/client`).
- **Icons:** `utils/icon-mapping.tsx` maps string names → `lucide-react` components; nav configs (`constants/*-nav.ts`) reference icons by string.
- **Charts:** Chart.js (`react-chartjs-2`) only (`recharts` was removed as an unused dependency in the Phase 5 bundle diet); config is centralized in per-feature `use-chart-options.ts` hooks that read CSS theme vars.
- **Landing page:** composed of section components in `components/landing/`, animated with `framer-motion` (Lenis + GSAP smooth scrolling was removed in the Phase 5 bundle diet — native scrolling with scrollIntoView).
- **Toasts:** `sonner` `<Toaster>` is mounted in `app/layout.tsx`; use `toast.*` from anywhere.

## Gotchas / dead references

- **`package.json` `name` is `"admin"`** — a leftover from scaffolding; ignore it. (The freelancer/equity-era dead code — `constants/routes.ts`, `constants/nav.ts`, `freelancer-*`, `client-shell`, old landing `navbar`/`footer`/`cta-section`/`how-it-works`/`role-selection` — was deleted in the Milestone 1 cleanup; the real routes are `app/founder/*`, `app/supporter/*`, and — since A1 — `app/admin/*` with its own `components/ui/admin-shell.tsx`.)
- **Public finance copy is reservation-truthful (audited in release-plan Phase 6, 2026-08-09)** — the FAQ, How It Works, and legal pages describe reservations in the current tense and keep all fee/refund terms (7% creator fee, 2% processing fee, all-or-nothing refunds) under explicit “when payments launch” framing, preserved for lawyer review. The audit fixed the last two false mechanism claims (the “reservations simply lapse” wording in terms §5.2 and the create-wizard deadline helper — no lapse mechanism exists). The dormant settlement RPC reads `platform_settings.platform_fee_rate` (currently 0.07), but that setting is not an MVP source of truth. Platform stats live in `constants/landing-stats.ts`.
- **RLS writes can fail silently** — if you add a client write to a table that has no matching `insert`/`update` policy, it's rejected (read-only tables like `kyc_verifications` / `transactions` are write-locked by design). Add an explicit policy or route the write through a `SECURITY DEFINER` RPC (see `0002`/`0003`/`0004`). The same applies to **`storage.objects`**: a new bucket needs explicit storage policies (see `0012`/`0016`/`0024`) or every API access is silently rejected. (Campaign image, team photo, and avatar uploads are all real Storage uploads since `0024`.)
- **Mock content is seed-only** — `scripts/seed.mjs` imports `mock/*.json` to populate DEV. Runtime pages and services read Supabase; do not reintroduce direct mock imports into application code.
- **Payments are OFF by design, but Step 4 is still blocking launch** — `PAYMENTS_ENABLED` (`constants/features.ts`) gates active money surfaces and is bundler-inlined (re-enabling = env change + redeploy). It remains the **single** flag: the Xazna integration adds no competing switch, only a provisioning condition (`isXaznaConfigured()` — are `XAZNA_MERCHANT_ID` + Basic credentials present?). Both must hold before the merchant route acts; with either missing it answers `-3 merchant unavailable` and produces no checkout URL. However, legacy database pledge/RPC paths remain reachable until Step 4, and some public/legal pages still use current-tense pledge/refund/fee wording. Do not claim the no-payment invariant is technically complete until those paths and copy are audited and disabled.
- **Observability is env-gated** — Sentry (`instrumentation.ts` + `instrumentation-client.ts` + `sentry.{server,edge}.config.ts`, no-ops without `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN`; `withSentryConfig`/source maps deliberately not wired yet) and PostHog (`components/layout/analytics-consent.tsx`, initializes only after cookie-consent accept AND `NEXT_PUBLIC_POSTHOG_KEY`). Error pages: `app/error.tsx` + `app/global-error.tsx` (hardcoded UZ+EN copy — no i18n inside error boundaries).
- Legal pages (`terms-conditions`, `privacy-policy`, `code-of-conduct`) carry a `NOTE (launch checklist)` doc comment above the page component: final wording needs lawyer review before launch.

## Reservation MVP execution program

The current delivery objective is a secure reservation-based MVP. Real payment collection remains disabled until a separate payment-readiness program is approved.

Before architecture, database, authorization, campaign lifecycle, reservation, payment, KYC, or launch work, read:

@docs/mvp/00-mvp-objective.md
@docs/mvp/02-mvp-scope.md
@docs/mvp/04-security-invariants.md
@docs/mvp/STATUS.md
@docs/mvp/DECISIONS.md

For larger work, also read:

@docs/mvp/01-current-project-review.md
@docs/mvp/03-engineering-roadmap.md
@docs/mvp/05-testing-strategy.md
@docs/mvp/06-launch-checklist.md

### MVP execution rules

- Work on one bounded pull request at a time.
- Verify review findings against the current repository before editing.
- PostgreSQL/RLS/RPCs are the final authorization boundary.
- Never solve authorization only with frontend redirects.
- Do not modify historical migrations; add corrective migrations.
- Keep real payments and legacy pledge writes disabled for the reservation MVP.
- Do not let browser code choose financial status, captured amounts, transaction references, or settlement state.
- Every security-sensitive rule requires automated database coverage.
- Do not continue into the next roadmap item after completing the requested task.
- Do not claim a check passed unless it was executed successfully.
- Update docs/mvp/STATUS.md after each completed PR.
- Record architectural decisions in docs/mvp/DECISIONS.md.
