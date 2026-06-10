# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

1Fund — a frontend-only MVP for a startup-investing marketplace. Next.js 16 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4. There is **no real backend**: data comes from JSON files in `mock/`, and "auth" is faked. Two user roles are actually built — **founder** and **investor**.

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
```

`_`-prefixed folders are private to the feature (Next.js excludes them from routing). Promote code to the global `components/`, `hooks/`, `utils/`, `constants/` **only when actually reused** across features — don't pre-abstract.

### Two distinct data-flow patterns (important)

1. **Direct mock import (the common case).** Most feature pages get data from a `_hooks/use-*-data.ts` hook that imports a `mock/*.json` file and returns it through `useMemo`. No network, no loading/error states. These hooks are the intended swap point for a future real API.

2. **Mock API routes (auth + users only).** `services/*` call `apiFetch` (`services/api-client.ts`) → `app/api/mock/**/route.ts`. These handlers use `runtime = "nodejs"` and read/**write** the JSON files in `mock/` via `fs`. The `useFetch` hook (`hooks/use-fetch.ts`) wraps these for client components.

When adding data, follow whichever pattern the surrounding feature already uses.

### Fake auth

`login`/`register` hit `/api/mock/auth/*`, which look users up in `mock/users.json` and return a base64 "token". The client stores the response in `localStorage` under the key `auth`. Route protection is **client-side only**: each `*Shell` reads `localStorage.auth`, checks `user.role`, and `router.replace("/login")` on mismatch. There is no server-side auth or middleware.

### Theming

Pure CSS variables defined in `app/globals.css` (`--background`, `--foreground`, `--surface`, `--border`, `--accent`, …) exposed to Tailwind v4 via `@theme inline`. Reference them as `bg-[var(--surface)]`, `text-[var(--muted)]`, etc. Theme is a single light scheme (dark mode was removed — see commit "simplify theme management").

### Other conventions

- **Path alias:** `@/*` maps to the repo root (e.g. `@/components/ui/...`, `@/mock/...`).
- **Icons:** `utils/icon-mapping.tsx` maps string names → `lucide-react` components; nav configs (`constants/*-nav.ts`) reference icons by string.
- **Charts:** both Chart.js (`react-chartjs-2`) and `recharts` are used; Chart.js config is centralized in per-feature `use-chart-options.ts` hooks that read CSS theme vars.
- **Landing page:** composed of section components in `components/landing/`, with smooth scrolling via Lenis + GSAP ScrollTrigger (`components/layout/smooth-scroll-provider.tsx`) and `framer-motion` for animations.
- **Toasts:** `sonner` `<Toaster>` is mounted in `app/layout.tsx`; use `toast.*` from anywhere.

## Gotchas / dead references

- **`constants/routes.ts` is stale** — it points at `/admin/*` and `/users`, and `login`/`register` redirect `admin` roles to `/admin/dashboard`, but **there is no `app/admin` directory**. Don't trust it as a source of truth for routes; the real routes are under `app/founder` and `app/investor`.
- **`freelancer-*` components/constants exist but have no routes** (`components/ui/freelancer-*`, `constants/freelancer-nav.ts`) — leftover scaffolding.
- **`package.json` `name` is `"admin"`** — also a leftover; ignore it.
- The mock API routes write to JSON on disk, which won't work on a read-only/serverless filesystem (e.g. Vercel). Fine for local dev only.
