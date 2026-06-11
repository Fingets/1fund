# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

1Fund — a frontend-only MVP for a reward-based, all-or-nothing crowdfunding platform (UZS currency; if a campaign misses its funding goal by the deadline, all pledges are refunded). Next.js 16 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4. There is **no real backend**: data comes from JSON files in `mock/`, and "auth" is faked. Two user roles are actually built — **founder** (campaign creator) and **supporter** (pledger). The working roadmap is `PLAN.md`.

## Commands

```bash
npm run dev          # dev server (http://localhost:3000)
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint (eslint-config-next + prettier compat)
npm run format       # prettier --write .
npm run format:check # prettier --check . (use in CI / before committing)
```

There is **no test runner configured** — `ARCHITECTURE.md` shows example test code, but no test deps, scripts, or test files exist. Don't claim tests pass; there are none to run.

The lockfile is `yarn.lock` (use `yarn install`), but the scripts above are package-manager-agnostic.

## Architecture

### Role-based App Router layout

Routes live under `app/<role>/<feature>/`. Each role has a client `layout.tsx` that conditionally wraps "protected" routes in a `*Shell` component (`components/ui/<role>-shell.tsx`) providing the header + sidebar grid. Public pages (landing `app/page.tsx`, `login`, `register`, legal pages) render without a shell.

### The canonical feature folder pattern

Every non-trivial page follows this structure (read `app/founder/analytics/ARCHITECTURE.md` for the full rationale — it's the reference for the whole app):

```
app/<role>/<feature>/
  page.tsx          # orchestration/composition ONLY — no business logic
  _components/       # page-specific UI; re-exported via _components/index.ts (barrel)
  _hooks/            # page-specific state & data hooks
  _types/            # page-specific TypeScript types
  _constants/        # page-specific constants (when present)
  _utils/            # feature-private helpers shared by sibling pages (when present)
```

`_`-prefixed folders are private to the feature (Next.js excludes them from routing). Promote code to the global `components/`, `hooks/`, `utils/`, `constants/` **only when actually reused** across features — don't pre-abstract.

### Two distinct data-flow patterns (important)

1. **Direct mock import (the common case).** Most feature pages get data from a `_hooks/use-*-data.ts` hook that imports a `mock/*.json` file (e.g. `founderProjects.json`, `supporterDashboard.json`, `supporterPledges.json`, `projectSupporters.json`, `pledgeHistory.json`, `recentlyFunded.json`, `supporterReferrals.json`) and returns it through `useMemo`. No network, no loading/error states. These hooks are the intended swap point for a future real API.

2. **Mock API routes (auth, users, campaign updates, reward tiers).** `services/*` call `apiFetch` (`services/api-client.ts`) → `app/api/mock/**/route.ts`. These handlers use `runtime = "nodejs"` and read/**write** the JSON files in `mock/` via `fs`. The `useFetch` hook (`hooks/use-fetch.ts`) wraps the GET-style ones for client components. Note: `mock/founderProjects.json` serves **both** patterns at once — core project data is direct-imported (pattern 1), while its `updates[]` and `rewardTiers[]` are read/written through `app/api/mock/projects/[id]/{updates,tiers}` on the founder side **and also direct-imported on the supporter side** (the dashboard updates feed and the pledge-confirmation tier match). Caveat that creates: direct JSON imports are bundled at build time, so in a production build a founder's runtime update/tier edit (which the API writes to disk) won't appear in those supporter views — acceptable for the mock MVP, resolved when the hooks swap to a real API.

When adding data, follow whichever pattern the surrounding feature already uses.

### Fake auth

`login`/`register` hit `/api/mock/auth/*`, which look users up in `mock/users.json` and return a base64 "token". The client stores the response in `localStorage` under the key `auth`. Route protection is **client-side only**: each `*Shell` reads `localStorage.auth`, checks `user.role`, and `router.replace("/login")` on mismatch. There is no server-side auth or middleware.

### Theming

Pure CSS variables defined in `app/globals.css` (`--background`, `--foreground`, `--surface`, `--muted`, `--border`, `--accent`, …) exposed to Tailwind v4 as color tokens via `@theme inline` (`--color-*`), which generates token utilities. **Prefer token utilities** — `bg-background`, `bg-surface`, `text-foreground`, `text-muted`, `border-border`, `bg-accent` — over the older arbitrary-value form (`bg-[var(--surface)]`, `text-[var(--muted)]`). A June 2026 migration converted most of the codebase to token utilities; some old-form classes remain (both forms resolve to the same vars — migrate them opportunistically when touching a file). Theme is a single light scheme (dark mode was removed — see commit "simplify theme management").

### Internationalization (i18n)

`next-intl` (v4) **without** URL-based locale routing — routes stay role-based, pages stay statically rendered, and there is no `[locale]` segment. Three locales: **EN (source of truth), UZ (Latin script), RU**.

- **Catalog:** `messages/{en,uz,ru}/<area>.json` — one JSON fragment per feature area (`landing`, `auth`, `shared`, `common`, `founder-*`, `supporter-*`, …). `messages/index.ts` imports every fragment and maps each file to a **top-level namespace** (`founder-project-detail.json` → `useTranslations("founderProjectDetail")`). When you add a fragment, register it in all three locale folders **and** in `messages/index.ts` (`buildCatalog` + the per-locale `buildCatalog({...})` calls). UZ/RU are **deep-merged over EN**, so any untranslated key falls back to English instead of throwing.
- **Provider:** `components/layout/locale-provider.tsx` wraps the app in `app/layout.tsx`. Locale lives in `localStorage` key `locale` (mirrors the client-only auth pattern), read via `useSyncExternalStore` so static HTML renders EN and the stored choice applies on hydration with no mismatch (known, accepted tradeoff: a brief EN flash for UZ/RU users on first paint — there is no server/cookie locale). `useLocaleSelection()` exposes `{locale, setLocale}`; `components/ui/language-toggle.tsx` is the UZ/RU/EN control (in the landing navbar + both shell headers).
- **Usage:** `const t = useTranslations("namespace")` then `t("key")`, `t("key", { arg })` (ICU args — formatting like `formatCurrency` stays in code, pass the formatted string in), `t("key", { count })` for ICU plurals, `t.rich("key", { tag })` for embedded markup. **Apostrophes in message values are typographic** (`’` U+2019; UZ uses `ʻ` U+02BB in `oʻ`/`gʻ`) — a straight `'` is an ICU escape char and breaks `{…}`/`#`.
- **What is NOT translated:** mock/data content (campaign names, descriptions, tier names, user names), brand names (1Fund, Payme, Click, Telegram…), URLs, icon-name strings, and any value used in comparisons/filters/style-maps. Enum-ish labels rendered **from** data values (statuses, categories) keep the raw value and are translated **for display only** via an explicit key-map with raw fallback — see `STATUS_KEYS`/`CATEGORY_KEYS` patterns in e.g. `supporter/rewards/_components/reward-card.tsx`.
- **Validation:** `npm run check:messages` (`scripts/check-messages.mjs`) checks every non-EN locale against EN via a real `@formatjs` ICU parse — leaf-key parity, ICU argument/plural/select/tag parity, and straight-apostrophe hazards. Run it after touching any message file.
- **Known limits (pre-launch / M6):** UZ + RU are **draft machine translations pending native review**; `toLocaleDateString("en-US", …)` calls and Chart.js `$`-prefixed formatters are not yet locale-aware; server error strings from the mock auth API stay English.

### Display currency (supporter-only)

Supporters can view amounts in UZS (canonical) or an approximate USD. `hooks/use-currency.ts` (`useCurrency()` → `{currency, setCurrency, format}`) mirrors the locale hook: `useSyncExternalStore` on `localStorage` key `currency`, **no provider** (each consumer subscribes independently). `format(amountUZS)` always takes a canonical UZS amount and renders it in the active currency; USD converts at a fixed mock rate (`constants/currency.ts` `UZS_PER_USD`) and is prefixed `≈` to signal an estimate. `components/ui/currency-toggle.tsx` lives in the supporter header. Applied to **informational/portfolio** supporter amounts only — the live pledge modal + confirmation receipt (real UZS checkout), the CSV export, and all founder-side amounts stay canonical UZS by design. When you add a supporter money display, use `useCurrency().format` rather than importing `formatCurrency` directly.

### Other conventions

- **Path alias:** `@/*` maps to the repo root (e.g. `@/components/ui/...`, `@/mock/...`).
- **Icons:** `utils/icon-mapping.tsx` maps string names → `lucide-react` components; nav configs (`constants/*-nav.ts`) reference icons by string.
- **Charts:** both Chart.js (`react-chartjs-2`) and `recharts` are used; Chart.js config is centralized in per-feature `use-chart-options.ts` hooks that read CSS theme vars.
- **Landing page:** composed of section components in `components/landing/`, with smooth scrolling via Lenis + GSAP ScrollTrigger (`components/layout/smooth-scroll-provider.tsx`) and `framer-motion` for animations.
- **Toasts:** `sonner` `<Toaster>` is mounted in `app/layout.tsx`; use `toast.*` from anywhere.

## Gotchas / dead references

- **`package.json` `name` is `"admin"`** — a leftover from scaffolding; ignore it. (The admin/freelancer/equity-era dead code — `constants/routes.ts`, `constants/nav.ts`, `freelancer-*`, `admin-shell`, `client-shell`, old landing `navbar`/`footer`/`cta-section`/`how-it-works`/`role-selection` — was deleted in the Milestone 1 cleanup; the real routes are only `app/founder/*` and `app/supporter/*`.)
- **Landing copy is the source of truth for product numbers** — the FAQ, How It Works, and legal pages all state the 5% creator fee, 2% supporter processing fee, and all-or-nothing refund; keep them in sync when any of those change. Platform stats live in `constants/landing-stats.ts`.
- The mock API routes write to JSON on disk, which won't work on a read-only/serverless filesystem (e.g. Vercel). Fine for local dev only.
- Legal pages (`terms-conditions`, `privacy-policy`, `code-of-conduct`) carry a `NOTE (launch checklist)` doc comment above the page component: final wording needs lawyer review before launch.
