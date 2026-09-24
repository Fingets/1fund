# 1fund

**Uzbekistan's reward-based crowdfunding platform.** Founders publish campaigns
after administrative review, supporters reserve interest, and no money is
collected during the reservation MVP.

Production: [1fund.uz](https://1fund.uz). Deployment status is recorded in
[STATUS.md](docs/mvp/STATUS.md); this branch prepares the backend replacement.

## Stack

- Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS v4
- Neon PostgreSQL through Vercel Marketplace, preserving PostgreSQL RLS/RPCs
- Better Auth for login, verified email, password reset, TOTP and backup codes
- Vercel Blob for public media; private Uzbekistan S3-compatible storage for KYC
- Vercel hosting; `main` auto-deploys production
- next-intl with UZ (default), RU and EN

Supabase services are no longer part of application runtime. Historical SQL and
migration-only tooling remain for preserving existing data and access rules.

## Quick start

```bash
yarn install --frozen-lockfile
cp .env.example .env.local
yarn dev
```

Fill the environment using the [backend setup guide](docs/VERCEL-BACKEND.md).
A UI-only build works without credentials; live authentication and data require
provisioned services. KYC remains unavailable until a private UZ store is set up.

For an empty development database, run `yarn db:migrate`, then set
`SEED_DEVELOPMENT=true` and a policy-compliant `SEED_PASSWORD` before `yarn seed`.
Demo accounts are `founder@example.test`, `supporter@example.test` and
`admin@example.test`. The admin must enroll MFA. Production is never seeded.

## Commands

| Command                                       | Purpose                                                   |
| --------------------------------------------- | --------------------------------------------------------- |
| `yarn dev` / `build` / `start`                | Develop, build, serve                                     |
| `yarn tsc --noEmit` / `lint` / `format:check` | Static checks                                             |
| `yarn check:messages`                         | EN/UZ/RU message parity                                   |
| `yarn test`                                   | Unit tests                                                |
| `yarn test:db`                                | Disposable PostgreSQL auth, RLS, replay and import checks |
| `yarn test:e2e`                               | Production-build browser smoke tests                      |
| `yarn db:migrate`                             | Migrate a fresh target or apply subsequent migrations     |
| `yarn db:import` / `media:import`             | Explicit one-time legacy transfer                         |
| `yarn auth:secrets`                           | Generate private auth/signing secrets locally             |
| `yarn gen:types`                              | Generate public database types; requires Docker           |
| `yarn archive`                                | Produce a sanitized source archive                        |

## Documentation map

- [`CLAUDE.md`](CLAUDE.md) — the maintained deep guide: architecture, data
  layer, RLS/migration workflow, i18n rules, gotchas. Read this first.
- [`docs/mvp/`](docs/mvp/) — the reservation-MVP program: objective, scope,
  **security invariants**, testing strategy, launch checklist,
  [`STATUS.md`](docs/mvp/STATUS.md) (session handoff), and
  [`DECISIONS.md`](docs/mvp/DECISIONS.md) (ADR log).
- [`docs/PRODUCTION-RUNBOOK.md`](docs/PRODUCTION-RUNBOOK.md) — environments,
  auth checklist, backups, credential rotation.
- [`docs/XAZNA-INTEGRATION.md`](docs/XAZNA-INTEGRATION.md) — the dormant
  payment integration; read before touching anything payment-adjacent.
- [`docs/archive/`](docs/archive/) — historical roadmaps (not current).

## Environments

Two Supabase projects since 2026-08-09: **dev** (CLI-linked, seedable, demo
data) and **production** (never seeded). A `db push` to production must pass
its `--db-url` explicitly — the repo link points at dev. Details and operator
checklists: [`docs/PRODUCTION-RUNBOOK.md`](docs/PRODUCTION-RUNBOOK.md) §1.

## Repository hygiene

### Package manager

**`yarn.lock` (Yarn Classic 1.x) is the authoritative lockfile.** `package.json`
pins `"packageManager": "yarn@1.22.22"`, so Corepack resolves the same version
locally and in CI.

```bash
yarn install --frozen-lockfile   # the only sanctioned install command
```

The `npm run <script>` entries are runner-agnostic and safe to invoke with any
client — but **never run `npm install` or `pnpm install`**, which would generate
a competing lockfile and fork dependency resolution. `package-lock.json`,
`pnpm-lock.yaml`, and `bun.lockb` are gitignored to make that mistake loud.

### Line endings

`.gitattributes` sets `* text=auto eol=lf`, so line endings are a property of
the repository rather than of each developer's `core.autocrlf`. If you cloned
before that file existed, reset your local override once:

```bash
git config core.autocrlf false
git add --renormalize .   # re-stages every text file under the LF policy
```

`--renormalize` rewrites line endings through the index without touching your
uncommitted content. Do **not** use the `git rm --cached -r . && git reset --hard`
recipe found in older notes — `reset --hard` silently discards work in progress.

`npm run format:check` runs in CI and will fail on CRLF.

**If `format:check` fails locally but CI is green**, the file is LF in the index
and CRLF only in your working tree — an editor or generator wrote CRLF directly,
bypassing git. `git diff` shows nothing (git normalizes on read), so the drift is
invisible until Prettier trips over it. Confirm and repair:

```bash
git ls-files --eol | grep w/crlf   # lists the drifted files
npm run format                     # Prettier writes LF (its endOfLine default)
```

This is the working-tree counterpart to `--renormalize` above, which only fixes
the index. Repairing a file that was already LF in the index produces **no git
diff** — expect `git status` to briefly report it as modified anyway, which is a
stale stat cache that `git add <file>` clears.

### Distributing source

Never hand-zip the project folder — that is how `.env.local`, `.git/`,
`.vercel/`, and `supabase/.temp/` escaped in an earlier review archive.

```bash
npm run archive          # -> dist/1fund-<sha>.zip
```

`scripts/archive.mjs` builds from a commit via `git archive`, so untracked and
gitignored files cannot be included, and it additionally asserts the resulting
manifest against a denylist of sensitive paths before writing anything. It
refuses to run on a dirty tree unless given `--allow-dirty`.

### Secret scanning

CI runs [gitleaks](https://github.com/gitleaks/gitleaks) (pinned binary) against
both the working tree and the full commit history. To reproduce locally, install
gitleaks and run:

```bash
gitleaks git . --config .gitleaks.toml --redact   # history
gitleaks dir . --config .gitleaks.toml --redact   # working tree
```

The `dir` scan reports your real `.env.local` if you have one. That is expected
and correct — the file is gitignored, so CI never sees it. Findings in any
_tracked_ file are real and must be fixed, not allowlisted.
