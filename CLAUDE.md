# CLAUDE.md

Guidance for coding agents working on 1Fund. `AGENTS.md` points here.

## Project and current backend

1Fund is a crowdfunding MVP built with Next.js 16, React 19,
TypeScript and Tailwind CSS v4. Founder, supporter and administrator areas are
implemented. **Real Xazna checkout is enabled** by the owner’s September 24 instruction.
Missing bank credentials produce an error; never fabricate success. Reservations
remain historical expressions of interest, not payments. Refunds are manual bank
operations. Telegram access requires a confirmed paid invoice.

The September 2026 replacement uses **Neon PostgreSQL through Vercel Marketplace,
Better Auth in the Vercel application, and Vercel Blob for public media**. Private
identity-document storage is designed for a separate Uzbekistan-hosted S3 store.
**Identity verification is paused** by the owner’s September 25 instruction,
pending a storage and operating-policy decision. Hide KYC UI and badges, block
intake/review APIs, and allow campaign approval and checkout without identity
verification. Keep email confirmation, admin MFA and payment checks enforced.
Read [docs/VERCEL-BACKEND.md](docs/VERCEL-BACKEND.md) for provisioning, legal
sources and cutover. This is the code architecture; consult `docs/mvp/STATUS.md`
for actual deployment status. Code completion does not prove a live cutover.

Supabase services are no longer used by application code. Its historical SQL
under `supabase/migrations` stays immutable and is replayed by the new migrator.
Legacy identity tables live in private `identity`; `storage` retains the media
registry. The migrator remaps only historical `auth.users`/`auth.mfa_factors`
table references to `identity.legacy_users`/`identity.legacy_mfa_factors`, and
checksums the executed SQL. Neon's provider-owned `auth` schema supplies JWT
helpers and must not receive application tables. Existing foreign keys, RLS and
RPCs are preserved. Old operational scripts and database tests
remain historical references, not current setup instructions.

## Commands and verification

Use **Yarn Classic 1.x**, pinned in `package.json`; `yarn.lock` is authoritative.
Never install with npm/pnpm or introduce a competing lockfile. `npm run` is fine
as a script runner.

- `yarn install --frozen-lockfile`
- `yarn dev`, `yarn build`, `yarn start`
- `yarn tsc --noEmit`, `yarn lint`, `yarn format:check`, `yarn check:messages`
- `yarn test`: unit tests; `yarn test:e2e`: Playwright production-build smoke tests
- `yarn test:db`: disposable loopback PostgreSQL/PGlite, real pg driver and Better
  Auth handler, authorization tests, migration replay and legacy import checks.
  It does not connect to a supplied database or require Docker.
- `yarn auth:secrets`: write gitignored signing/auth secrets without printing them
- `yarn db:migrate`: apply immutable SQL history plus new `database/*.sql` to a
  fresh Neon target, then checksum and skip applied migrations on later runs
- `yarn db:import`, `yarn media:import`: explicitly configured one-time legacy
  transfer; source is read-only. Follow the cutover guide and verify backups.
- `yarn seed`: empty development database only; set `SEED_DEVELOPMENT=true` and a
  policy-compliant `SEED_PASSWORD`. Creates founder/supporter/admin@example.test,
  sample campaigns and tiers. Never truncates data or seeds production.
- `yarn gen:types`: generate `types/database.types.ts` from public PostgreSQL
  schema (the dev-only generator requires Docker); never hand-edit generated types
- `yarn archive`: sanitized source archive and tracked-secret-path verification

CI runs typecheck, lint, formatting, message parity, units, database checks,
production build, browser smoke checks and gitleaks. Run checks appropriate to
the change. Before production, additionally test the real Neon Data API, Blob
callbacks, email delivery and Uzbekistan storage; local emulation is insufficient.

Line endings are LF (`.gitattributes`). Secrets belong in gitignored `.env.local`
or the deployment environment, following `.env.example`. Never expose database
URLs, signing keys, auth secrets, Blob tokens or private S3 keys to browser code.

## Data layer and authorization

PostgreSQL RLS, column grants and guarded RPCs are the final authorization
boundary. Frontend redirects alone are never authorization. Use the narrow
client for each execution context:

- `utils/backend/client.ts`: browser client, obtains short-lived signed identity
  tokens from `/api/backend/token`; queries through Neon Data API/PostgREST
- `utils/backend/server.ts`: cookie-aware server reads
- `utils/backend/public.ts`: cookie-free anonymous reads for public ISR pages
- `utils/backend/require-role.ts`: server-side route/action role guard
- `utils/backend/admin.ts`: server-only, explicit allowlisted Xazna operations;
  never import into a client component
- `utils/backend/middleware.ts`: verified Better Auth session route gate

Expose only the public schema through Neon Data API. Do not enable automatic
broad public-schema grants: they override privacy and protected-column ACLs.
Private auth tables live in the unexposed `identity` schema. Tokens have a
60-second lifetime, fixed audience `1fund-data` and only `anon`/`authenticated`
roles. Never mint service-role or administrator database tokens for browsers.

Better Auth (`lib/auth/options.ts`, `/api/auth/*`) owns email/password login,
verification/reset mail through Resend, HttpOnly sessions, TOTP and backup codes.
Signup roles are whitelist-mapped in PostgreSQL: only founder/supporter may be
created. Role promotion requires a trusted administrative database operation.
Suspended profiles cannot use protected data or write paths. **Every admin
requires MFA**, including local development. `is_admin()` verifies the live,
unexpired, MFA-verified session and active admin profile; client input cannot
set assurance. Admins enroll again after legacy import; old sessions are not
copied. `NEXT_PUBLIC_ADMIN_URL` isolates the admin host when configured; log in
on that host. No wildcard trusted origins or shared-domain cookies by default.

Public media uses browser-to-Blob uploads with server-issued, scoped tokens and
provider-authenticated callbacks. `storage.objects` preserves owner/role/status
rules. Storage uses a separate, small pool on `DATABASE_URL_UNPOOLED` because
Neon's pooler rejects the native `pg_session_jwt` startup key. Verified Better
Auth claims are signed with a pool-local Ed25519 key and bound transactionally;
setting PostgREST's `request.jwt.claims` alone does not identify a Neon user.
KYC uses signed conditional PUT to the configured private UZ store and
server HEAD verification before a private attestation permits metadata insertion.
The browser cannot forge that attestation. Downloads require the owner or an
MFA-verified admin and expire after 60 seconds. No UZ provider means no uploads
or downloads; never add a foreign fallback. Known public Blob URLs remain public.

User-editable profile columns require explicit column grants. Public founder
attribution uses `public_profiles`; reservation history uses a scoped immutable
snapshot. Active/successful/ended campaigns are public; owners and verified
admins can read the other states. Child rows inherit campaign visibility.
Telegram group links are exposed only through relationship-scoped projections.

Campaign create/update and reservation create/cancel use transactional RPCs.
Project create/edit reaches those RPCs through `/api/campaigns`, using the same
verified-session native-JWT transaction as uploads. This avoids a cold Data API
connection losing claims when the native helper first loads inside a guarded
function. Preserve database timestamp precision for stale-edit checks; never
retry campaign writes automatically. See `docs/NEON-FIRST-REQUEST.md`.
Only active founders own campaigns, only active supporters reserve, and an
active campaign does not require identity verification during the owner-approved
pause (`constants/features.ts` and `database/0046`). Campaign deadlines and lifecycle
rules remain in migrations 0034–0037. KYC submission cannot self-verify. Admin
RPCs append audit records; ordinary clients cannot write audit or finance tables.
Campaign funding totals use `campaign_stats`: only bank-confirmed captured
Xazna payments count. Historical reservation engagement remains separately
labelled. Never store derived totals or count reservations as paid funding.

Payments use database/0041–0044; see docs/BANK-SETUP.md for bank-owned setup.
New migrations belong in `database/`; preserve `supabase/migrations/0001`–`0037`.
Run migrations and database tests; regenerate types when the public API changes.
Do not restore historical broad grants. `types/database.types.ts` is generated.

Feature data lives in `services/*` or per-feature `_hooks/use-*-data.ts`.
Runtime code never imports mock JSON; mock files only feed the development seed.
Public pages use five-minute ISR with explicit admin revalidation after changes.
The real Xazna path is enabled by default (explicit false is an emergency
switch) and requires provider credentials to create checkout;
read `docs/XAZNA-INTEGRATION.md` before touching its money-unit contract.

## Architecture

### Role-based App Router layout

Routes live under `app/<role>/<feature>/`. Each role has a client `layout.tsx` that conditionally wraps "protected" routes in a `*Shell` component (`components/ui/<role>-shell.tsx`) providing the header + sidebar grid and the client-side session/role check. Public pages (landing `app/page.tsx`, `login`, `register`, legal pages, the public `campaigns/[id]` page — whose `[id]` segment carries the campaign slug) render without a shell.

### The canonical feature folder pattern

Every non-trivial page follows this structure (read `app/founder/analytics/ARCHITECTURE.md` for the full rationale — it's the reference for the whole app):

```
app/<role>/<feature>/
  page.tsx          # orchestration/composition ONLY — no business logic
  _components/       # page-specific UI; re-exported via _components/index.ts (barrel)
  _hooks/            # page-specific state & data hooks (database queries)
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
- **Known limits (pre-launch):** UZ + RU are **draft machine translations pending native review**; `toLocaleDateString("en-US", …)` calls and Chart.js `$`-prefixed formatters are not yet locale-aware; Better Auth error strings surface in English.

### Display currency (supporter-only)

Supporters can view amounts in UZS (canonical) or an approximate USD. `hooks/use-currency.ts` (`useCurrency()` → `{currency, setCurrency, format}`) mirrors the locale hook: `useSyncExternalStore` on `localStorage` key `currency`, **no provider** (each consumer subscribes independently). `format(amountUZS)` always takes a canonical UZS amount and renders it in the active currency; USD converts at a fixed mock rate (`constants/currency.ts` `UZS_PER_USD`) and is prefixed `≈` to signal an estimate. `components/ui/currency-toggle.tsx` lives in the supporter header. Applied to **informational/portfolio** supporter amounts only — checkout, reservation intent/confirmation amounts, the CSV export, and all founder-side amounts stay canonical UZS by design. When you add a supporter money display, use `useCurrency().format` rather than importing `formatCurrency` directly.

### Other conventions

- **Path alias:** `@/*` maps to the repo root (e.g. `@/components/ui/...`, `@/services/...`, `@/utils/backend/client`).
- **Icons:** `utils/icon-mapping.tsx` maps string names → `lucide-react` components; nav configs (`constants/*-nav.ts`) reference icons by string.
- **Charts:** Chart.js (`react-chartjs-2`) only (`recharts` was removed as an unused dependency in the Phase 5 bundle diet); config is centralized in per-feature `use-chart-options.ts` hooks that read CSS theme vars.
- **Landing page:** composed of section components in `components/landing/`, animated with `framer-motion` (Lenis + GSAP smooth scrolling was removed in the Phase 5 bundle diet — native scrolling with scrollIntoView).
- **Toasts:** `sonner` `<Toaster>` is mounted in `app/layout.tsx`; use `toast.*` from anywhere.

## Gotchas / dead references

- **Package identity:** `package.json` names this application `1fund-web`.
- **Public finance copy follows the September 24 payment decision** — Xazna collects into 1Fund’s merchant account, private Telegram access follows confirmed payment, and refunds are manual bank operations. Never promise automatic refunds or invent payment, refund or payout completion. Settlement fees come from the stored platform setting and actual payout records; public payment totals exclude reservations. Platform stats live in `constants/landing-stats.ts`.
- **RLS writes can fail silently** — if you add a client write to a table that has no matching `insert`/`update` policy, it's rejected (read-only tables like `kyc_verifications` / `transactions` are write-locked by design). Add an explicit policy or route the write through a `SECURITY DEFINER` RPC (see `0002`/`0003`/`0004`). The same applies to **`storage.objects`**: a new bucket needs explicit storage policies (see `0012`/`0016`/`0024`) or every API access is silently rejected. (Campaign image, team photo, and avatar uploads are all real Storage uploads since `0024`.)
- **Mock content is seed-only** — `scripts/seed-neon.mjs` imports `mock/*.json` to populate DEV. Runtime pages and services read Neon; do not reintroduce direct mock imports into application code.
- **Real checkout is enabled:** migration 0043 permits guarded invoice creation; migration 0032 still blocks legacy pledge and settlement writes. Missing bank configuration produces an error. A configured credential alone does not prove bank acceptance testing passed.
- **Observability is env-gated** — Sentry (`instrumentation.ts` + `instrumentation-client.ts` + `sentry.{server,edge}.config.ts`, no-ops without `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN`; `withSentryConfig`/source maps deliberately not wired yet) and PostHog (`components/layout/analytics-consent.tsx`, initializes only after cookie-consent accept AND `NEXT_PUBLIC_POSTHOG_KEY`). Error pages: `app/error.tsx` + `app/global-error.tsx` (hardcoded UZ+EN copy — no i18n inside error boundaries).
- Legal pages (`terms-conditions`, `privacy-policy`, `code-of-conduct`) carry a `NOTE (launch checklist)` doc comment above the page component: final wording needs lawyer review before launch.

## Reservation MVP execution program

The original reservation-only objective is retained in the roadmap documents as historical context. The owner’s September 24 decisions in `docs/mvp/DECISIONS.md` supersede its no-payment restrictions and authorize the live cutover. Production now uses a fresh Neon database, real Xazna checkout, paid-only supporter Telegram access and manual bank refunds. The previous backend is preserved; its records were not imported, as the owner explicitly chose a fresh start.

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
- Keep legacy pledge and direct financial writes disabled; real payments use guarded Xazna invoices and authenticated bank callbacks only.
- Do not let browser code choose financial status, captured amounts, transaction references, or settlement state.
- Every security-sensitive rule requires automated database coverage.
- Do not continue into the next roadmap item after completing the requested task.
- Do not claim a check passed unless it was executed successfully.
- Update docs/mvp/STATUS.md after each completed PR.
- Record architectural decisions in docs/mvp/DECISIONS.md.
