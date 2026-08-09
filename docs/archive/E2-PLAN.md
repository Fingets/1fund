# E2 — Backend Foundation (Supabase) — Plan

**Stack (decided 11 Jun 2026):** the app stays **Next.js**; data moves to
**Supabase** — Postgres + Auth + Storage — hosted on **Vercel**. This phase
replaces the `mock/*.json` layer, the fake `localStorage` auth, and the
`fs`-writing `app/api/mock/**` routes with a real database.

The full schema is in **`supabase/migrations/0001_initial_schema.sql`** (16
tables + enums + triggers + RLS + a `campaign_stats` view). This doc is the
_execution_ roadmap: what to provision, how the swap is sequenced, and the
reconciliation gotchas. It was derived from a mapping pass over every mock file
and its consumers.

---

## The golden rule: the `use-*-data.ts` hooks are the swap point

The codebase already concentrates data access in `_hooks/use-*-data.ts` (direct
JSON imports) and `services/*` (mock API). E2 swaps each of those to a Supabase
query **without touching the components that consume them**. We migrate one
_vertical slice_ at a time, seeding the DB from the same mock JSON so each slice
is verifiable against known data.

## Stored vs derived (do **not** create tables for derived values)

Computed in views/queries over `campaigns` + `pledges`, never stored as truth:

- `funds_raised`, `backers_count`, `progress` → the `campaign_stats` view.
- `minimum_contribution` = MIN(tier amount); `reward_slots_left` = `quantity_limit − slots_taken`.
- `days_left` = `deadline − now()`; campaign `active/successful/ended` display state (only `draft/submitted/cancelled` are stored lifecycle).
- All dashboards + analytics (`founderDashboard`, `supporterDashboard`, `founderAnalytics`) → views/RPCs.
- `recentlyFunded` ticker + `landing-stats` bar → live `COUNT`/`SUM` queries (drop the "illustrative" label from E1.6 once real).
- Founder "Supporters" summary cards, referral totals → aggregates, not columns.

**Oversell safety:** tiers store `slots_taken` (count-**up**) with a
`CHECK (slots_taken <= quantity_limit)`; the pledge insert does an atomic guarded
`UPDATE … slots_taken = slots_taken + 1` in the same transaction. (The mock's
count-down `slotsLeft`, rewritten wholesale with no concurrency safety, is gone.)

---

## Migration sequence (lowest-risk first)

- [x] **E2.0 Foundation** _(done 12 Jun 2026)_ — Supabase project provisioned (eu-central-1)
  - linked; `0001_initial_schema.sql` applied; `@supabase/supabase-js` + `@supabase/ssr`
    installed; typed clients in `utils/supabase/{client,server,admin,public,middleware}.ts`;
    `types/database.types.ts` generated; `scripts/seed.mjs` (`yarn seed`) loads the mock JSON
    (real auth users, merged campaigns, slotsLeft→slots_taken, pledges, testimonials) — all
    REST-verified, `campaign_stats` view working.
- [x] **E2.2 Auth** _(done 12 Jun 2026)_ — `services/auth-service.ts` now wraps
      `supabase.auth.signInWithPassword` / `signUp` (role+name in metadata → `handle_new_user`
      trigger creates the profile). Login/register use it + read `role` from `profiles` to
      route; the `localStorage('auth')` gate in both shells is replaced by a real Supabase
      session + `profiles.role` check (passes the user's name to the header avatar); logout
      is `supabase.auth.signOut()`. **Server-side enforcement** via `proxy.ts` (Next 16's
      renamed middleware) → `updateSession` refreshes the session and redirects unauthenticated
      `/founder/*` + `/supporter/*` requests to `/login`. Verified live: logged-out
      /founder/dashboard → 307 /login; login as `founder2@example.com` → real session cookie →
      /founder/dashboard with the "S" (Sarah Chen) avatar from the live profile.
      **Note:** new-user registration needs the project's "Confirm email" toggle OFF (Supabase
      dashboard → Authentication → Sign In/Providers → Email) until E3 wires email — the code
      already handles the `needsConfirmation` case gracefully. Seeded users are pre-confirmed.
- [~] **E2.1 Campaign reads** — **public `/campaigns/[slug]` page done** (12 Jun): server-rendered
  from Supabase (`utils/supabase/public.ts` cookie-less client + `_data/get-campaign.ts`),
  `generateMetadata`/`generateStaticParams` from the DB, by slug; renders header/stats/funding
  - About/tiers/team/updates from live data; verified logged-out. **Supporter browse list
    done** (12 Jun): `useProjectsData` reads campaigns + campaign_stats + reward_tiers from
    Supabase (by slug, with a loading state); cards link by slug and show the real derived
    funding. The supporter **detail** still serves the rich hardcoded mock content (extended
    descriptions, market/traction, growth data — not yet modelled in the schema) but
    `useProjectData` now resolves by slug too, so card→detail links work. **Remaining:** the
    founder browse/detail + dashboards, the confirmation tier-match, modelling the detail's
    rich content so it can move to Supabase, and repointing the mock-id `/campaigns/1` share
    links to slugs.
- [ ] **E2.3 Campaign writes** — the create wizard `handleSubmit` (today a no-op `setTimeout`) → `insert` into `campaigns` + bulk-insert `reward_tiers`/`milestones`/`team_members`; **build the missing edit page**; point `project-updates-service` + `reward-tiers-service` at real `insert`/`upsert` (the tiers PUT-replace becomes an upsert/diff so pledge FKs aren't orphaned). Move team/cover images from base64 data-URLs to **Supabase Storage** (`campaign-media` bucket).
- [ ] **E2.x Money reads** — swap `rewards`/`history`/`supporters`/`confirmation` hooks to read seeded `pledges` + `transactions` + `refunds` + `payouts`. _(The real pledge **write** + the all-or-nothing settlement engine is **E3** — the schema already supports it via per-pledge status + the payouts/refunds tables.)_
- [x] **E2.x Engagement** _(done 13 Jun 2026)_ — `referrals`, `notifications` (+ the first real writes: mark-as-read), `messages` (+ send-message write). All three were direct-import reads with no service layer; each is now Supabase-backed and RLS-scoped.
  - **`messages` done (E2.10, 13 Jun)** — both inbox pages read conversations + threads from Supabase via `services/messages-service.ts` + the shared `hooks/use-messages.ts`, RLS-scoped to the two participants. Sending a message is a real `insert` (`msg_send`); opening a thread marks the other party's messages read (`msg_update`); "Contact Creator" opens/creates a thread by campaign slug (`conv_insert`). The two missing write policies shipped in `0003_messaging.sql`; the seed now loads 3 conversations / 10 messages (Michael ↔ the founders he backed) so the inbox isn't empty. Perspective ("the other party", which bubbles are mine, unread counts) is derived from the current user id, so one data shape serves both roles. Verified live (embed query, send, mark-read, valid + spoofed conv_insert, founder scoping).
  - **`notifications` done (E2.11, 13 Jun)** — all four consumers (founder + supporter notifications pages **and** both shell-header bells) now read the current user's feed from Supabase via `services/notifications-service.ts` + the rewritten role-based `hooks/use-notifications.ts`, RLS-scoped (`notifications_read`). Mark-as-read + mark-all-as-read are real `update`s (`notifications_update`), optimistic with revert-on-failure (no migration needed — both policies already shipped in 0001). The "View project" link token is resolved per role in the service (supporter→slug, founder→mock-id via the same slug→mock-id bridge). Seed now loads 7 notifications (Michael's feed + 2 founder alerts for Sarah), reworded off the equity era (pledges/backers, not investments) and re-dated to June 2026. Verified live (RLS scoping, mark-one, mark-all, slug embed).
  - **`referrals` done (E2.12, 13 Jun)** — the supporter referrals page reads the user's `referrals` rows from Supabase (`referrals_read` scopes to `referrer_id`) inline in `_hooks/use-referral-data.ts` (the rewards pattern — read-only + supporter-only, so no shared service). Headline stats (count / credited / pending) are derived from the rows, and the referral _code_ — not modelled in the schema — is derived deterministically from the profile name (`MICHAEL1F`), so displayed and shared `?ref=` links match. Crediting stays an E3 concern; this is a read of referrals already attributed. Seeded from `mock/supporterReferrals.json` (4 friends, 47k credited / 12k pending) so amounts stay consistent; the dead `REFERRAL_CREDIT_RATE` export was dropped. Verified live (RLS scoping — Michael sees 4, another supporter 0; derived totals match).
- [x] **E2.13 Account-security writes** _(done 13 Jun 2026)_ — **password change** real on both roles (`services/auth-service.ts changePassword`: `signInWithPassword` reauth to enforce the current password, then `auth.updateUser`); **KYC** read + submit via a SECURITY DEFINER `submit_kyc()` RPC (`0004`) that upserts submission-only fields and can never self-verify (the table's RLS is read-only by design). `services/kyc-service.ts` + shared `hooks/use-kyc.ts` drive the supporter `KYCStatusSection`, founder `VerificationStatus`, and the supporter settings Verification tab off real status; types regenerated for the RPC; seed adds Michael=verified/Sarah=pending; de-mocked the stale "(Mock)" success toasts (×3 locales). Deleted dead `mock/supporterProfile.json`. **Deferred → E3:** founder _settings_ verification tab (ID/phone-OTP — no columns + SMS provider), 2FA, session-timeout, account soft-delete, payment methods/history. Verified live (submit can't self-verify, idempotent, RLS isolation, direct insert rejected 42501, password reauth).
- [x] **E2.14 Dead mock-API cleanup** _(done 13 Jun 2026)_ — removed the legacy fake-REST island now that auth + all writes are on Supabase: the three `app/api/mock/*` routes (auth/login, auth/register, users — the whole `app/api/` tree) + the dead closure only they used (`services/api-client.ts`, `services/users-service.ts`, `hooks/use-fetch.ts`, `mock/users.json`, `types/user.ts`), verified by import-trace. No `app/api/*` routes remain; every data path is now a Supabase service/hook. (`web/CLAUDE.md` still describes the old mock/fake-auth architecture — a dedicated E2 docs rewrite is the remaining cleanup.)
- [ ] **E2.x Derived surfaces** — dashboard/analytics views; live recently-funded + platform-stats queries.

After each slice: `tsc` + `lint` + a live click-through, then tick the box. Keep
the mock JSON around as the seed source until every slice is migrated.

---

## Reconciliations the seed script must handle

1. **Two datasets, one campaign tree.** `projects.json` (supporter) and
   `founderProjects.json` (founder) describe the _same_ campaigns with divergent
   fields (`shortDescription` vs `description`, `thumbnailURL` vs `images[]`,
   `founder` string vs `team[]`). Merge into one `campaigns` row per id. IDs
   differ: supporter has `1,2,3,4,5,7,8`; founder has only `1–5` → campaigns 7 &
   8 get empty child tables. Also collapse the **hardcoded per-id maps** in
   `use-project-details.ts` (full description, tags, problem/solution/market/
   traction) into `campaigns` columns.
2. **Founder identity.** The founder is only a display string today → map name →
   a real `profiles` row and set `campaigns.owner_id`.
3. **Tier slots.** `slotsLeft` → `slots_taken = quantity_limit − slotsLeft`.
4. **Three pledge shapes → one row.** `supporterPledges` (portfolio),
   `pledgeHistory` (transactions), `projectSupporters` (founder view) are
   projections of one pledge fact; dedupe into `pledges` (+ `transactions` +
   `refunds`). Assign `backer_id` (mock has none on the supporter side); pledges
   7–10 have no `projectId` → map or drop.
5. **Global notifications.** `notifications.json` has no owner → assign `user_id`
   per row on seed.
6. **USD-era money.** `users.json` `fundingGoal` / `min/maxInvestment` are
   `$`-era seed values, not canonical UZS → clean, don't migrate verbatim.
7. **Receipts/docs/contracts.** Static `/documents/*.pdf` paths with no real
   files → Storage object paths or out of scope.

---

## What you need to provision (gate for E2.0)

1. Supabase project under `khusniddin.akhmadjanov@gmail.com` (EU/Frankfurt region).
2. `.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY` (service_role **only** in `.env.local`, never in chat).
3. _(Optional)_ Vercel CLI + the Supabase Marketplace integration to auto-sync env vars.

Once that's in place: I apply the migration, write + run the seed, then start the
**Auth** slice (E2.2) as the first working vertical.

_Schema rationale + the full stored-vs-derived + swap-point map: see the
`0001_initial_schema.sql` comments and the design notes that produced them._
