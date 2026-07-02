# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

1Fund — a reward-based, all-or-nothing crowdfunding platform (UZS currency; if a campaign misses its funding goal by the deadline, all pledges are refunded). **Next.js 16** (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4, with a **Supabase** backend (Postgres + Auth + Storage), hosted on **Vercel**. Two user roles are built — **founder** (campaign creator) and **supporter** (pledger).

The app began as a frontend-only mock MVP (roadmap `PLAN.md`, milestones M0–M6 done) and is mid-way through **E2**, the migration that swaps the `mock/*.json` layer + fake `localStorage` auth for real Supabase (roadmap + execution log: `E2-PLAN.md`, and the schema-design notes in `supabase/migrations/0001_initial_schema.sql`). Auth and most authenticated reads/writes are now real; some read-only/illustrative surfaces still read mock JSON (see **Data layer** below).

## Commands

```bash
npm run dev          # dev server (http://localhost:3000)
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint (eslint-config-next + prettier compat)
npm run format       # prettier --write .
npm run format:check # prettier --check . (use in CI / before committing)
npm run check:messages   # validate i18n catalog parity (run after touching messages/)
npm run seed         # node --env-file=.env.local scripts/seed.mjs — (re)seed Supabase from mock JSON
npm run gen:types    # regenerate types/database.types.ts from the linked Supabase project
```

There is **no test runner configured** — `app/founder/analytics/ARCHITECTURE.md` shows example test code, but no test deps, scripts, or test files exist. Don't claim tests pass; there are none to run. Per-slice verification has instead been: `tsc --noEmit` + `lint` + `check:messages` + `build`, plus a live RLS click-through/script against the seeded DB.

The lockfile is `yarn.lock` (use `yarn install`), but the scripts above are package-manager-agnostic.

## Data layer (Supabase)

The old mock layer (direct `mock/*.json` imports, `fs`-writing `app/api/mock/**` routes, base64 `localStorage` auth) has been largely replaced. **There are no `app/api/*` routes anymore** — every data path is a Supabase service or hook.

### Clients (`utils/supabase/*`)

Pick the client by execution context:

- **`client.ts`** — `createClient()`, browser/Client Component, public **anon** key. The common case for `"use client"` hooks/services.
- **`server.ts`** — Server Component / Route Handler / Server Action, cookie-aware.
- **`public.ts`** — cookie-less anon client for **public, cacheable server reads** (e.g. the public campaign page).
- **`admin.ts`** — **service-role, bypasses RLS. SERVER-ONLY** (for server provisioning / settlement / seeding); never import into client code. (Currently unused — `scripts/seed.mjs` builds its own service-role client inline.)
- **`middleware.ts`** — `updateSession()` used by `proxy.ts`.

### Auth (server-enforced)

`services/auth-service.ts` wraps `supabase.auth.signInWithPassword` / `signUp` / `signOut` / `changePassword`. `login`/`register` call it and read `role` from the `profiles` table to route. Session lives in Supabase auth **cookies**, not `localStorage`. **`proxy.ts`** (Next 16's renamed middleware) runs `updateSession` to refresh the session cookie and redirect unauthenticated `/founder/*` + `/supporter/*` requests to `/login`; each `*Shell` additionally checks the live session + `profiles.role` client-side. A `handle_new_user` trigger creates the `profiles` row from signup metadata (name + role).

> **Gotcha:** the Supabase project is set to **auto-confirm** email (a remote dashboard setting, not in-repo) until E3 wires real confirmation, so registration logs in immediately; `auth-service` still handles the `needsConfirmation` case if that ever changes. Seeded users are pre-confirmed.

### Schema, RLS, and the stored-vs-derived rule

The schema is in **`supabase/migrations/0001_initial_schema.sql`** — 16 tables (identity / campaigns / money / engagement; the in-app messaging tables `conversations`/`messages` were later dropped in `0010`) + enums + `updated_at` triggers + **RLS on every table** + a `campaign_stats` view. `types/database.types.ts` is **generated** (`npm run gen:types`) — never hand-edit it; regenerate after a migration that changes the schema or adds an RPC.

**Derived values are NEVER stored** — they come from views/queries: `funds_raised` / `backers_count` / `progress` (the `campaign_stats` view), `minimum_contribution` = MIN(tier), `reward_slots_left` = `quantity_limit − slots_taken`, `days_left`, and the `active/successful/ended` display state (only `draft/submitted/cancelled/...` lifecycle is stored).

**RLS is the access-control source of truth, and a missing policy fails silently** — a client write to a table with no matching `insert`/`update` policy is rejected with no error in some paths (this is intentional for read-only tables like `kyc_verifications` and `transactions`). When a write needs logic RLS can't express, it goes through a **`SECURITY DEFINER` RPC**:

- **`create_pledge`** (`0002`) — atomically matches the highest affordable not-sold-out tier, claims a slot under the not-oversold CHECK, inserts the pledge, returns a server `txn_ref`.
- **`submit_kyc`** (`0004`) — submit-only KYC upsert (sets `documents_submitted` + `submitted_at`; opens a `pending` request on first submit / re-opens a `rejected` one, never downgrades a verified row); **can never self-verify** (verifier-controlled flags stay untouched).
- **`0010`** removed the in-app messaging feature — dropped the `conversations`/`messages` tables and their RLS policies (`0001`'s `conv_read`/`msg_*`, `0003`'s `conv_insert`/`msg_update`). Creator↔backer contact now happens in per-reward Telegram groups (`reward_tiers.telegram_link`, added in `0009`).
- **`0012`/`0013`** added the app's **first Storage bucket** — public `campaign-videos` (50 MiB cap, MP4/WebM/OGG only) with owner-folder (`<auth.uid()>/…`) policies on `storage.objects`; select is owner-scoped (public-URL playback bypasses RLS, so no anon select is needed). Founder video upload (`services/campaign-video-service.ts`) lands the file's public URL in `campaigns.video_url`. The silent-RLS-fail gotcha applies to `storage.objects` too. Known pre-launch limit: any authenticated account may upload to its own folder (no role gate — `profiles.role` is client-supplied at signup — and no quota beyond the per-file cap).

Migration workflow: write `supabase/migrations/000N_*.sql` → `npx supabase db push` → `npm run gen:types` (if types changed) → `npm run seed` if the change needs reseeding.

### The swap point + what's still mock

The codebase concentrates data access so the mock→Supabase swap is one-file-per-feature:

- **`services/*`** — shared, cross-role logic: `auth`, `campaign`, `campaign-video` (Storage upload/cleanup), `pledge`, `profile`, `kyc`, `notifications`, `project-updates`, `reward-tiers`.
- **Per-feature `_hooks/use-*-data.ts`** — supporter-only/read-only fetches done inline in the feature hook (e.g. `use-rewards-data.ts`); global hooks `hooks/use-{notifications,kyc,currency,time-ago}.ts`.

**Still mock-backed** (these import `mock/*.json` directly — verify before assuming a surface is live): the **public landing page** social-proof sections (`projects.json`, `testimonials.json`, `recentlyFunded.json`) + sitemap/structured-data; the standalone **founder analytics** page (`founderAnalytics.json`); the **supporter campaign-detail page's** illustrative growth/market/roadmap sections; and the **supporter support-history _detail_ page** (`pledgeHistory.json` — the history _list_ is on Supabase, only the per-transaction detail stays mock). *(The **founder campaign-detail page** + its supporters/analytics tabs were migrated to Supabase by slug in S2.1 — `use-founder-project.ts` / `use-project-supporters.ts`; the route token is now the campaign slug everywhere, and the slug↔mock-id bridges are gone.)* The supporter detail resolver (`useSupporterCampaign`) is a **hybrid**: seeded campaigns (slug→mock id) keep their hardcoded narratives (not modelled in the schema) while any other campaign renders real DB data.

The `mock/*.json` files therefore now serve as: (1) the **seed source** for `scripts/seed.mjs`; (2) the **rich detail-content fallback** for the supporter hybrid resolver; (3) the backing data for the not-yet-migrated surfaces above. When migrating a surface, swap its `use-*-data` hook / service to Supabase without touching the components that consume it; keep the mock JSON as the seed source until the slice is done.

### Seed + env

`scripts/seed.mjs` (`npm run seed`) is idempotent — it clears the app tables and re-inserts from the mock JSON (real auth users via the admin client, merged campaigns + tiers + milestones + team, slotsLeft→slots_taken, a representative pledge set, notifications, KYC rows). **All seeded users share the password `password123`.** Demo accounts: `founder2@example.com` (Sarah Chen, owns EcoTech), `investor@example.com` (Michael Roberts — the one backer with pledges/verified KYC), `founder@example.com` (Alex Thompson), `investor2@example.com` (Emily Johnson).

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

`next-intl` (v4) **without** URL-based locale routing — routes stay role-based, pages stay statically rendered, and there is no `[locale]` segment. Three locales: **EN (source of truth), UZ (Latin script), RU**.

- **Catalog:** `messages/{en,uz,ru}/<area>.json` — one JSON fragment per feature area (`landing`, `auth`, `shared`, `common`, `founder-*`, `supporter-*`, …). `messages/index.ts` imports every fragment and maps each file to a **top-level namespace** (`founder-project-detail.json` → `useTranslations("founderProjectDetail")`). When you add a fragment, register it in all three locale folders **and** in `messages/index.ts` (`buildCatalog` + the per-locale `buildCatalog({...})` calls). UZ/RU are **deep-merged over EN**, so any untranslated key falls back to English instead of throwing.
- **Provider:** `components/layout/locale-provider.tsx` wraps the app in `app/layout.tsx`. Locale lives in `localStorage` key `locale` (same client-only persistence pattern as the currency toggle), read via `useSyncExternalStore` so static HTML renders EN and the stored choice applies on hydration with no mismatch (known, accepted tradeoff: a brief EN flash for UZ/RU users on first paint — there is no server/cookie locale). `useLocaleSelection()` exposes `{locale, setLocale}`; `components/ui/language-toggle.tsx` is the UZ/RU/EN control (in the landing navbar + both shell headers).
- **Usage:** `const t = useTranslations("namespace")` then `t("key")`, `t("key", { arg })` (ICU args — formatting like `formatCurrency` stays in code, pass the formatted string in), `t("key", { count })` for ICU plurals, `t.rich("key", { tag })` for embedded markup. **Apostrophes in message values are typographic** (`’` U+2019; UZ uses `ʻ` U+02BB in `oʻ`/`gʻ`) — a straight `'` is an ICU escape char and breaks `{…}`/`#`.
- **What is NOT translated:** data content (campaign names, descriptions, tier names, user names — whether from the DB or mock), brand names (1Fund, Payme, Click, Telegram…), URLs, icon-name strings, and any value used in comparisons/filters/style-maps. Enum-ish labels rendered **from** data values (statuses, categories) keep the raw value and are translated **for display only** via an explicit key-map with raw fallback — see `STATUS_KEYS`/`CATEGORY_KEYS` patterns in e.g. `supporter/rewards/_components/reward-card.tsx`.
- **Validation:** `npm run check:messages` (`scripts/check-messages.mjs`) checks every non-EN locale against EN via a real `@formatjs` ICU parse — leaf-key parity, ICU argument/plural/select/tag parity, and straight-apostrophe hazards. Run it after touching any message file.
- **Known limits (pre-launch):** UZ + RU are **draft machine translations pending native review**; `toLocaleDateString("en-US", …)` calls and Chart.js `$`-prefixed formatters are not yet locale-aware; Supabase/GoTrue auth error strings surface in English.

### Display currency (supporter-only)

Supporters can view amounts in UZS (canonical) or an approximate USD. `hooks/use-currency.ts` (`useCurrency()` → `{currency, setCurrency, format}`) mirrors the locale hook: `useSyncExternalStore` on `localStorage` key `currency`, **no provider** (each consumer subscribes independently). `format(amountUZS)` always takes a canonical UZS amount and renders it in the active currency; USD converts at a fixed mock rate (`constants/currency.ts` `UZS_PER_USD`) and is prefixed `≈` to signal an estimate. `components/ui/currency-toggle.tsx` lives in the supporter header. Applied to **informational/portfolio** supporter amounts only — the live pledge modal + confirmation receipt (real UZS checkout), the CSV export, and all founder-side amounts stay canonical UZS by design. When you add a supporter money display, use `useCurrency().format` rather than importing `formatCurrency` directly.

### Other conventions

- **Path alias:** `@/*` maps to the repo root (e.g. `@/components/ui/...`, `@/services/...`, `@/utils/supabase/client`).
- **Icons:** `utils/icon-mapping.tsx` maps string names → `lucide-react` components; nav configs (`constants/*-nav.ts`) reference icons by string.
- **Charts:** both Chart.js (`react-chartjs-2`) and `recharts` are used; Chart.js config is centralized in per-feature `use-chart-options.ts` hooks that read CSS theme vars.
- **Landing page:** composed of section components in `components/landing/`, with smooth scrolling via Lenis + GSAP ScrollTrigger (`components/layout/smooth-scroll-provider.tsx`) and `framer-motion` for animations.
- **Toasts:** `sonner` `<Toaster>` is mounted in `app/layout.tsx`; use `toast.*` from anywhere.

## Gotchas / dead references

- **`package.json` `name` is `"admin"`** — a leftover from scaffolding; ignore it. (The admin/freelancer/equity-era dead code — `constants/routes.ts`, `constants/nav.ts`, `freelancer-*`, `admin-shell`, `client-shell`, old landing `navbar`/`footer`/`cta-section`/`how-it-works`/`role-selection` — was deleted in the Milestone 1 cleanup; the real routes are only `app/founder/*` and `app/supporter/*`.)
- **Landing copy is the source of truth for product numbers** — the FAQ, How It Works, and legal pages all state the 5% creator fee, 2% supporter processing fee, and all-or-nothing refund; keep them in sync when any of those change. Platform stats live in `constants/landing-stats.ts`.
- **RLS writes can fail silently** — if you add a client write to a table that has no matching `insert`/`update` policy, it's rejected (read-only tables like `kyc_verifications` / `transactions` are write-locked by design). Add an explicit policy or route the write through a `SECURITY DEFINER` RPC (see `0002`/`0003`/`0004`). The same applies to **`storage.objects`**: a new bucket needs explicit storage policies (see `0012`/`0013`) or every API access is silently rejected. (Campaign *image* upload is still a simulated toast; only the campaign *video* upload is real.)
- **Build-time bundling of mock content** — direct `mock/*.json` imports are bundled at build time, so for the still-mock detail/analytics surfaces a runtime change won't appear until the surface is migrated to Supabase. Acceptable until each slice swaps.
- **Payments are copy-only** — Payme/Click are described in the UI and modelled in the schema (`transactions`/`payouts`/`refunds`) but not integrated; the all-or-nothing settlement engine + real payment rails are **E3**.
- Legal pages (`terms-conditions`, `privacy-policy`, `code-of-conduct`) carry a `NOTE (launch checklist)` doc comment above the page component: final wording needs lawyer review before launch.
