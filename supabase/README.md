# Supabase — 1Fund DB

This directory holds the schema source-of-truth (SQL migrations + RLS) and
config for the Supabase CLI.

## TL;DR for local dev

```bash
# 1. One-time: install the Supabase CLI (or use `yarn supabase`)
brew install supabase/tap/supabase   # macOS
scoop install supabase                # Windows
# ...or rely on the devDep: `yarn supabase ...`

# 2. Start the local stack (Postgres + Auth + Storage + Studio + Inbucket)
yarn db:start

# 3. Apply migrations + seed
yarn db:reset

# 4. Browse the DB at http://localhost:54323
```

Local URLs (defaults from `config.toml`):

| Service  | URL                                    |
| -------- | -------------------------------------- |
| Postgres | postgresql://postgres:postgres@127.0.0.1:54322/postgres |
| API      | http://localhost:54321                 |
| Studio   | http://localhost:54323                 |
| Inbucket | http://localhost:54324 (catches outbound email) |

`yarn db:start` prints your local **anon** and **service role** keys —
paste them into `.env.local`.

## Migrations

```
supabase/
├── config.toml                       # CLI config (ports, auth, storage)
├── seed.sql                          # local-dev seed, applied by `db:reset`
└── migrations/
    ├── 20260517120000_initial_schema.sql   # tables, enums, indexes, triggers, helper fns
    └── 20260517120001_rls_policies.sql     # RLS policies on every table
```

### Adding a new migration

```bash
yarn supabase migration new <descriptive_name>
# Edit the new file under supabase/migrations/
yarn db:reset   # rebuild local DB to verify it applies cleanly
```

### Pushing to staging / prod

```bash
# One-time: link the local project to a remote Supabase project.
yarn supabase link --project-ref <project-ref>

# Then:
yarn supabase db push                # apply pending migrations to remote
yarn supabase db pull                # pull remote schema into a new local migration
```

## RLS philosophy

- **Every table** in `public` has RLS enabled. No exceptions.
- **Public reads** (anon): only `projects.status in ('live', 'funded')` and
  the associated `project_media` / `team_members` / `milestones`.
- **Authenticated reads**: all profiles (for displaying founder/investor
  names on projects). Own investments. Own threads/messages. Own
  notifications.
- **Authenticated writes**: founders can create + edit their own projects
  (only while `status='draft'`). Investors can create threads with founders
  of live projects. Users can update read receipts on their own messages
  and notifications.
- **Service-role only**: all mutations on `investments`, `payment_transactions`,
  and `audit_log`. These go through server actions that have already verified
  authorization in application code.
- **Admin overrides**: `public.is_admin()` is checked on every table to
  grant full access to admin users.

The `is_admin()`, `is_project_founder()`, and `is_thread_participant()`
helper functions are `SECURITY DEFINER` so they can read the underlying
tables without triggering recursive RLS.

## Schema source-of-truth vs Drizzle

- **SQL migrations** are the source-of-truth for table shape, constraints,
  RLS policies, triggers, and functions.
- **`db/schema.ts`** is a hand-written Drizzle mirror used purely as a
  **typed query layer**. When SQL changes, update Drizzle to match.
- Verify they're in sync by running `yarn db:pull` against a freshly-reset
  local DB and diffing the generated output against `db/schema.ts`.

## Seed data

`seed.sql` creates a handful of canned users + projects + a thread for
local dev. Every seeded user's password is `password123`. Don't use this
file against production — `db:reset` would wipe and reseed it.
