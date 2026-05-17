# 1Fund — Web

Startup investing marketplace connecting founders and investors. Built with Next.js 16, React 19, and Tailwind v4. UZ-first launch market.

> **Status:** pre-MVP. The codebase is currently being migrated off mock JSON data onto a real Supabase backend. See `PLAN.md` (TBD) for the phased execution plan.

## Getting started

```bash
yarn install
cp .env.example .env.local   # fill in values as backends come online
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | What it does |
| --- | --- |
| `yarn dev` | Run the Next.js dev server |
| `yarn build` | Production build |
| `yarn start` | Serve the production build |
| `yarn lint` | ESLint (Next + Prettier compat) |
| `yarn format` | Prettier write |
| `yarn format:check` | Prettier check (CI-friendly) |

## Project structure

```
app/                # Next.js App Router routes
  (founder|investor)/  # role-scoped sections, gated by middleware (Phase 1)
  api/mock/         # temporary mock API routes — replaced in Phase 1
components/         # UI primitives + landing sections + role-specific shells
hooks/              # shared React hooks
services/           # client-side service wrappers around API calls
mock/               # seed JSON data — replaced by Supabase in Phase 1
types/              # shared TypeScript types
utils/              # framework-agnostic helpers (format, date, csv, etc.)
```

Each feature page under `app/**` follows the `_components / _hooks / _types / _constants` pattern documented in `app/founder/analytics/ARCHITECTURE.md`.

## Roles

- **Founder** — raises funding, manages projects and investors
- **Investor** — browses startups, invests, tracks portfolio
- **Admin** — reviews company documents, KYC, manages users (Phase 2)

## Environment variables

See `.env.example` for the full list. Values for Supabase, Sentry, PostHog, Click, Payme, Sumsub, and Resend will be added as those integrations come online.
