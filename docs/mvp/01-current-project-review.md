# 1Fund Full Project Review

**Review date:** 2026-07-31  
**Scope:** Static review of the uploaded `web.zip` repository: application code, Supabase migrations/RLS/RPCs, authentication, payments, KYC, i18n, UI/accessibility, tests, CI, documentation, and repository hygiene.

## Executive verdict

1Fund is a substantial and thoughtfully engineered MVP. It has a clear feature-oriented structure, typed Supabase access, migration-based backend design, an admin audit model, MFA-aware admin authorization, private KYC documents, and a careful idempotent Xazna callback.

However, the project is **not ready for an untrusted public launch** in its current state. The most important issues are not ordinary frontend polish; they are database trust-boundary and data-integrity issues:

- anonymous clients can read sensitive profile columns;
- anonymous clients can read draft/submitted/cancelled campaign records and child content;
- founder/supporter role separation is not enforced in campaign/reservation/payment database paths;
- a legacy direct pledge insert policy and RPC remain callable and can create fake financial records;
- campaign deadlines are not enforced by the write RPCs;
- founders can edit funding goals and deadlines after activation;
- campaign creation/editing spans multiple non-transactional requests;
- the distributed ZIP contains live-looking secrets and local deployment metadata.

These are fixable, and the existing migration discipline gives the project a good foundation for resolving them cleanly.

---

## Reviewed architecture

- Next.js 16.1.1, React 19.2, TypeScript strict mode, Tailwind CSS 4.
- Supabase Postgres/Auth/Storage with 27 SQL migrations.
- Founder, supporter, and admin application areas.
- Manual KYC workflow and private document storage.
- No-payment reservation launch plus a dormant Xazna payment integration.
- EN/UZ/RU message catalogs.
- Vitest unit tests, Playwright smoke tests, and GitHub Actions CI in Git HEAD.
- Approximately 424 TypeScript/TSX files across application and shared source areas.
- 280 of 388 files under `app`, `components`, `hooks`, and `context` are Client Components (72.2%).

---

# P0 — Launch blockers

## 1. The uploaded archive exposes credentials and local project metadata

The ZIP contains:

- `.env.local`
- `.git/`
- `.vercel/`
- `.claude/`
- `supabase/.temp/`

The `.env.local` file includes variable names for the Supabase project URL, anon key, service-role key, and database password. The values were deliberately not copied into this report.

The files are ignored by Git, but Git ignore rules do not protect manually created ZIP archives.

### Impact

Anyone receiving the archive may obtain database administration credentials, deployment identifiers, Git history, and local tooling state. The Supabase service-role key bypasses RLS.

### Required action

- Rotate the Supabase service-role key and database password if this archive left a trusted channel.
- Export source through `git archive`, a clean checkout, or an explicit allowlist.
- Add a release/archive script that excludes `.env*`, `.git`, `.vercel`, `.claude`, `.temp`, build outputs, and local caches.
- Run a secret scanner in CI and before external delivery.

---

## 2. All profile columns are publicly readable

`profiles` contains phone, location, bio, social links, locale, notification preferences, company details, investment preferences, investment ranges, referral code, and referral credit:

- `supabase/migrations/0001_initial_schema.sql:47-79`

The RLS policy permits every caller to select every profile row:

- `supabase/migrations/0001_initial_schema.sql:368-371`

```sql
create policy profiles_read on profiles for select using (true);
```

### Impact

An anonymous caller can query private profile and preference data directly through the Supabase Data API. UI components selecting only a few public columns do not restrict what an API caller can request.

### Required action

- Revoke anonymous/authenticated direct SELECT access to the base `profiles` table.
- Create a narrow `public_profiles` view containing only intentionally public fields such as `id`, public display name, avatar, and approved founder/company fields.
- Give users an owner-only policy for their complete row.
- Give admins access through the existing `is_admin()` boundary.
- Audit every view/RPC that currently joins `profiles`.

---

## 3. Private campaign states and child records are publicly readable

The initial policies make all campaign rows and all reward tiers, updates, milestones, and team members public:

- `supabase/migrations/0001_initial_schema.sql:376-399`

```sql
create policy campaigns_read on campaigns for select using (true);
create policy tiers_read on reward_tiers for select using (true);
create policy updates_read on campaign_updates for select using (true);
create policy milestones_read on campaign_milestones for select using (true);
create policy team_read on team_members for select using (true);
```

### Impact

Anonymous API callers can inspect draft, submitted, rejected/draft-returned, and cancelled campaign content, including unreleased rewards, team information, milestones, and updates. Client-side filters to active campaigns are not an authorization boundary.

### Required action

Public access should require the parent campaign to be in an intentionally public state, for example:

```sql
status in ('active', 'successful', 'ended')
```

Owners should see their own campaigns in every state; admins should see all. Child-table policies should require either a public parent campaign, the campaign owner, or an admin.

---

## 4. Founder/supporter role separation is mostly a UI convention

Campaign write policies require ownership and an active account, but not `role = 'founder'`:

- `supabase/migrations/0015_admin_users_kyc.sql:296-330`

Reservation and Xazna invoice functions require an active account and prevent self-funding, but do not require `role = 'supporter'`:

- `supabase/migrations/0022_reservation_kyc_hardening.sql:58-80`
- `supabase/migrations/0026_xazna_payments.sql:100-125`

The proxy only authenticates protected routes and explicitly leaves role enforcement to client shells:

- `utils/supabase/middleware.ts:5-12`
- `app/admin/layout.tsx:1-38`
- `app/founder/layout.tsx:1-37`
- `app/supporter/layout.tsx:1-33`

### Impact

A supporter can call the campaign tables directly and create or modify owned campaigns. A founder can call supporter reservation/payment RPCs for someone else’s campaign. The visible routes may redirect them, but the database accepts the request.

### Required action

Add `is_founder()` and `is_supporter()` SECURITY DEFINER helpers and enforce them in:

- campaign insert/update/delete policies;
- reward/update/milestone/team write policies;
- `create_reservation`;
- `cancel_reservation` where appropriate;
- `create_xazna_invoice`;
- any future pledge/payment RPC.

Also move route-role checks into server layouts or the proxy for cleaner UX and defense in depth. Database enforcement remains mandatory.

---

## 5. The legacy pledge path can create fake financial records

The pledge table accepts caller-controlled amount, status, transaction reference, reward tier, and backer identity constrained only to the caller’s own ID:

- `supabase/migrations/0001_initial_schema.sql:207-218`
- `supabase/migrations/0001_initial_schema.sql:401-405`
- `supabase/migrations/0015_admin_users_kyc.sql:332-334`

The legacy `create_pledge` RPC remains granted to all authenticated users:

- `supabase/migrations/0015_admin_users_kyc.sql:166-258`

It creates an `authorized` pledge without payment-provider proof. `campaign_stats` counts both `authorized` and `captured` rows:

- `supabase/migrations/0001_initial_schema.sql:336-346`

### Impact

An authenticated caller can insert or generate fake financial activity and inflate campaign totals/backer counts. A UI feature flag does not revoke database/API access. The data can also contaminate future settlement, analytics, admin, and payment surfaces.

### Required action

For the no-payment launch:

- revoke INSERT on `pledges` from `authenticated`;
- drop `pledges_insert`;
- revoke execute on `create_pledge` from `authenticated`;
- consider dropping the legacy RPC entirely after preserving migration history in a new corrective migration.

For live payments, create pledges only inside a verified, transactional payment callback function. The client should never choose a financial status or transaction reference.

---

## 6. Campaign deadlines are not enforced by reservation or payment writes

The write paths check only `status = 'active'`:

- `create_pledge`: `supabase/migrations/0015_admin_users_kyc.sql:194-198`
- `create_reservation`: `supabase/migrations/0022_reservation_kyc_hardening.sql:73-76`
- `create_xazna_invoice`: `supabase/migrations/0026_xazna_payments.sql:117-121`

### Impact

If a campaign remains `active` after its deadline, direct API callers can continue reserving or initiating payment. UI-derived “ended” labels do not prevent database writes.

### Required action

Every open-campaign write path should lock and validate the campaign row and require both:

```sql
status = 'active' and deadline > now()
```

Add an automated campaign-closing/settlement job or make “open” a database-derived invariant. Define explicitly whether a pre-deadline invoice may be paid after the campaign deadline.

---

## 7. Founders can change core economic terms after launch

The owner update policy permits updates to the entire owned campaign row. The moderation trigger protects only status transitions:

- `supabase/migrations/0015_admin_users_kyc.sql:299-302`
- `supabase/migrations/0017_campaign_moderation.sql:154-190`

The edit service updates funding goal and deadline regardless of campaign state:

- `services/campaign-service.ts:173-187`

### Impact

A founder can change the funding goal, deadline, descriptions, risks, and media after supporters have reserved or paid. Changing goal/deadline can alter whether a campaign succeeds and the terms supporters relied on.

### Required action

At database level, make core economic fields immutable after submission or activation. Any allowed amendment should be versioned, audited, admin-approved, and surfaced to supporters. Preserve the terms accepted by each reservation/pledge as a snapshot.

---

## 8. Campaign creation and editing are not transactional

Creation uses separate requests for campaign, rewards, milestones, and team, followed by a best-effort delete rollback:

- `services/campaign-service.ts:60-135`

Editing updates the campaign, deletes/reinserts team members, then deletes/reinserts milestones in separate requests:

- `services/campaign-service.ts:173-230`

### Impact

Network or policy failure can leave partially-created or partially-edited projects. A failed reinsert can leave previously valid team/milestone data deleted. Concurrent edits can overwrite one another.

### Required action

Move create/edit into transactional Postgres RPCs or server-only transaction orchestration. Validate the entire payload first. Add optimistic concurrency, such as a version number or expected `updated_at`, to prevent lost updates.

The slug check is also a race-prone check-then-insert operation:

- `services/campaign-service.ts:51-58`

Generate/retry slugs atomically at the database boundary.

---

# P1 — High-priority reliability and product issues

## 9. Date-only deadlines are stored at UTC midnight

Creation and editing store:

```ts
`${formData.campaignDeadline}T00:00:00Z`;
```

- `services/campaign-service.ts:71`
- `services/campaign-service.ts:181`

In Uzbekistan, this represents 05:00 local time on the selected date, not the end of that date.

### Required action

Either collect an explicit local closing time or interpret a selected date as local end-of-day in `Asia/Tashkent`, then convert to UTC once at the server/database boundary.

---

## 10. The current working tree has all automated tests deleted

Git HEAD contains:

- 8 Vitest unit test files;
- 1 Playwright smoke test file with 10 smoke tests.

The uploaded working tree marks all of them deleted. CI still runs `npm test` and `npm run test:e2e`.

### Impact

The current checkout has no active regression suite. The CI test steps may fail from “no tests” or, if configured otherwise, pass without meaningful coverage.

### Required action

Restore the tests before merging. Add database integration tests for all P0 authorization invariants; the existing tests focus mainly on pure helpers and public smoke behavior, not RLS/RPC attack cases.

Recommended database tests:

- anon cannot read private profile columns;
- anon cannot read draft campaign content;
- supporter cannot write campaigns;
- founder cannot reserve/pay;
- suspended users cannot upload or write;
- direct pledge insertion is rejected;
- expired campaigns reject reservations/invoices;
- active campaign funding goal/deadline are immutable;
- payment callback is idempotent and amount-bound.

---

## 11. The working tree contains large line-ending/lockfile churn

`git diff --stat` shows approximately 6,516 insertions and 7,542 deletions, dominated by `yarn.lock` and CRLF/whitespace changes. `git diff --check` reports extensive trailing-whitespace findings in the lockfile.

### Impact

Real changes become difficult to review, merge conflicts increase, and security-relevant modifications can be hidden in formatting noise.

### Required action

Normalize line endings with `.gitattributes`, regenerate the lockfile with one package-manager/version, and separate formatting-only changes from functional changes.

---

## 12. Supabase errors are frequently collapsed into empty states

Examples destructure `{ data }` without checking `error`:

- `app/_data/landing.ts:199`
- `app/api/payments/xazna/route.ts:169`
- `app/api/payments/xazna/route.ts:290`
- `app/campaigns/[id]/_data/get-campaign.ts:102`
- `app/supporter/rewards/_hooks/use-rewards-data.ts:77`
- `app/supporter/history/_hooks/use-history-data.ts:52`
- `services/profile-service.ts:54`
- `services/profile-service.ts:149`

### Impact

Outages, schema drift, RLS regressions, and malformed queries appear to users as “no data,” making diagnosis difficult and potentially hiding security changes.

### Required action

Adopt one query wrapper that checks errors, attaches operational context, reports unexpected failures to Sentry, and returns explicit loading/empty/error states.

---

## 13. Storage write policies do not enforce active status or role

Campaign image and avatar writes check only authentication and an owner-prefixed path:

- `supabase/migrations/0024_image_buckets.sql:37-91`

### Impact

Suspended users can continue uploading. Any authenticated role can use campaign storage. Public buckets can become unbounded user-hosting surfaces without quotas and cleanup.

### Required action

Add active-account checks, founder role checks for campaign media, content type/size restrictions, per-user quotas, orphan cleanup, and rate limiting. Prefer paths that include a campaign ID and verify campaign ownership.

KYC documents should also be virus/malware scanned before an admin opens them, even though the bucket itself is private and the policies are substantially stronger.

---

## 14. Payment settings remain mock implementations

The supporter payment settings use hard-coded cards/bank accounts and collect card number and CVV into React state, then simulate persistence with delays:

- `app/supporter/settings/_components/payment-methods-section.tsx:29-49`
- `app/supporter/settings/_components/payment-methods-section.tsx:63-74`
- `app/supporter/settings/_components/payment-methods-section.tsx:76-149`

The UI is currently hidden while payments are disabled, which is good.

### Required action

Do not enable this surface. Replace it with hosted/tokenized payment-provider components. The application must never collect or store raw CVV, and mock financial records must not be shown as if they belong to the signed-in user.

---

# P2 — Performance, maintainability, and accessibility

## 15. The application is heavily client-rendered

280 of 388 TS/TSX files under `app`, `components`, `hooks`, and `context` contain a Client Component directive (72.2%). Several high-level layouts and data-heavy dashboards hydrate before role/data checks finish.

### Impact

Larger JavaScript payloads, slower startup on lower-end mobile devices, more client waterfalls, and weaker server-side access/SEO behavior.

### Required action

Default route/page/layout composition to Server Components. Keep interactive islands client-side. Load data on the server where possible and pass minimal serialized props to filters, dialogs, forms, and charts.

---

## 16. Every locale and feature catalog is imported into the root client provider

`messages/index.ts` statically imports all EN/UZ/RU fragments. The raw JSON catalogs total approximately 350 KB before JavaScript/module overhead. `LocaleProvider` passes the full selected catalog at the root:

- `messages/index.ts`
- `components/layout/locale-provider.tsx:63-78`
- `app/layout.tsx:66-76`

### Impact

Every route can pay for all locale/feature messages. Locale is stored only in localStorage, so server HTML always renders Uzbek and `<html lang>` changes after hydration.

### Required action

Store locale in a cookie or locale route segment, resolve it server-side, and load only the active locale plus route-relevant namespaces. Generate localized metadata and server-render the correct `<html lang>`.

---

## 17. Russian font coverage is not configured

The root loads Geist with only the Latin subset:

- `app/layout.tsx:14-21`

### Impact

Russian text may use fallback fonts with inconsistent metrics and visual hierarchy.

### Required action

Use a font/subset with Cyrillic coverage and test EN/UZ/RU layouts for text expansion and line wrapping.

---

## 18. Shared form labels and errors are not programmatically associated

The shared `Input`, `Select`, and `Textarea` components render labels without `htmlFor`, controls without generated/forwarded IDs, and errors without `aria-describedby`/`aria-invalid`:

- `components/ui/form-controls.tsx:41-70`
- `components/ui/form-controls.tsx:99-142`
- `components/ui/form-controls.tsx:169-191`

### Impact

Screen readers and voice-control users receive weaker field names and error context across many forms.

### Required action

Add `id`, `name`, `required`, `aria-invalid`, and `aria-describedby` support centrally. Generate stable IDs when callers do not provide one. Connect helper/error text using IDs and use an appropriate live region for submission errors.

---

## 19. Several icon/search controls lack accessible names

Examples include notification buttons, avatar/profile links, and search inputs in founder/supporter headers:

- `components/ui/founder-header.tsx`
- `components/ui/supporter-header.tsx`

### Required action

Add `aria-label`, `aria-expanded`, `aria-controls`, visible or screen-reader search labels, keyboard focus treatment, and menu semantics.

---

## 20. User-supplied URLs need centralized validation

Database-backed URLs are rendered directly in links, including team social links and profile websites:

- `app/founder/projects/[id]/_components/project-team.tsx:69-90`
- `app/supporter/projects/[id]/_components/project-team-section.tsx:87-108`
- `app/admin/users/_components/user-detail-drawer.tsx:236-247`

### Required action

Validate and normalize URLs at write time and again before rendering. Allow only `https:` and expected hosts for provider-specific fields. Apply the same rule to Telegram links, document/receipt links, embeds, and campaign media.

---

## 21. The CSP intentionally permits unsafe script execution modes

- `next.config.ts:22-36`

The policy includes both `'unsafe-inline'` and `'unsafe-eval'` for scripts.

### Impact

The CSP provides substantially less protection against injected script execution.

### Required action

Move toward nonce/hash-based scripts and verify whether production Chart.js/GSAP usage truly requires `unsafe-eval`. Tighten image/media/connect hosts as upload and provider rules become fixed.

---

## 22. Large components should be split by domain responsibility

Largest examples:

- `app/founder/projects/create/page.tsx` — 873 lines
- `app/founder/projects/[id]/edit/_components/edit-project-form.tsx` — 578 lines
- `app/supporter/settings/_components/payment-methods-section.tsx` — 552 lines
- `app/register/page.tsx` — 521 lines
- `app/founder/projects/create/_hooks/use-create-project-form.ts` — 435 lines

### Required action

Share one campaign schema and step component system between create/edit. Separate orchestration, validation, upload state, and presentation. Use a shared runtime schema such as Zod at client and server boundaries, backed by database constraints.

---

## 23. Display currency uses a fixed mock FX rate

- `constants/currency.ts:4-24`

This is explicitly display-only, but can still be mistaken for current financial information.

### Required action

Label converted amounts clearly as estimates with a rate timestamp, or remove USD display until a reliable rate source and caching policy exist. Never use the display conversion for settlement.

---

## 24. Documentation has drifted

Examples:

- `docs/PRODUCT-FLOWS.md:156-157` says there is no admin approval step, while the current project has a review gate.
- `docs/PRODUCT-FLOWS.md:231` says there is no admin/review role.
- `services/admin-mfa-service.ts:9-11` describes DB-level AAL2 as future work, while migration `0023_admin_aal2.sql` implements it.
- `README.md` remains generic Create Next App documentation.
- `package.json` is still named `admin`.

### Required action

Make `README.md` the concise operational entry point, keep one authoritative architecture/security document, mark historical plans as archived, and add a migration-to-feature matrix.

---

# What is already strong

## Database and security foundations

- The project uses SQL migrations rather than ad-hoc dashboard-only schema changes.
- Admin authorization is DB-enforced through `is_admin()` and SECURITY DEFINER RPCs.
- Migration `0023_admin_aal2.sql` adds MFA/AAL2 awareness to the actual DB boundary.
- Admin actions are appended to `admin_audit_log`.
- Signup role metadata is whitelist-mapped, and profile role/status columns are protected by column-level UPDATE grants in `0014_admin_foundation.sql:63-76`.
- KYC documents use a private bucket and controlled review flow.

## Payment callback design

- Basic credentials are compared with `timingSafeEqual`:
  - `app/api/payments/xazna/route.ts:49-80`
- Payment application is delegated to a database RPC and recognizes duplicate callbacks:
  - `app/api/payments/xazna/route.ts:241-275`
- The underlying Xazna migration uses row locking/idempotent outcomes rather than trusting client state.
- The service-role client remains server-only.

## Engineering organization

- Feature folders and role-specific surfaces are easy to navigate.
- Supabase generated types include recent tables/functions such as reservations, KYC documents, audit data, and Xazna invoices.
- CI in Git HEAD includes install, typecheck, lint, i18n validation, unit tests, build, Playwright smoke tests, and failure artifacts.
- The message-catalog checker and locale fallback design show good internationalization discipline, even though delivery should be optimized.
- The no-payment feature flag correctly hides unfinished money UI from normal navigation; the remaining problem is database revocation, not the visible gating concept.

---

# Recommended remediation sequence

## Phase 1 — Security migration before any public exposure

Create one corrective migration, for example `0028_public_data_and_role_hardening.sql`, that:

1. replaces public profile access with a narrow public view;
2. restricts campaign/child public reads by campaign status;
3. adds `is_founder()` and `is_supporter()`;
4. applies role checks to campaign/reservation/invoice paths;
5. revokes direct pledge insertion and legacy `create_pledge` execution;
6. enforces deadline checks;
7. blocks active/submitted campaign economic-field mutation;
8. tightens storage writes for status/role.

Add SQL/integration tests for every invariant in the same change.

## Phase 2 — Data integrity

1. Replace multi-request campaign create/update with transactional RPCs.
2. Add optimistic concurrency/versioning.
3. Snapshot campaign/reward terms on reservation/pledge.
4. Automate deadline closure and settlement state transitions.
5. Normalize deadlines through `Asia/Tashkent` at the server boundary.

## Phase 3 — Restore engineering safety

1. Restore deleted tests.
2. Normalize line endings and lockfile generation.
3. Add secret scanning and clean archive tooling.
4. Make Supabase query errors explicit.
5. Update README/runbooks/product flows.

## Phase 4 — Frontend quality

1. Move route role/locale/data resolution server-side.
2. Split locale catalogs by active locale and route namespace.
3. Fix shared form accessibility first, then header/menu controls.
4. Refactor create/edit campaign forms around shared schemas/components.
5. Replace all mock payment settings before enabling payments.
6. Tighten CSP and validate all external URLs.

---

# Verification limitations

This was a comprehensive static source review. I attempted to install dependencies so I could run typecheck, lint, unit tests, build, and Playwright, but the sandbox could not resolve `registry.npmjs.org` (`EAI_AGAIN`). The archive does not contain `node_modules`, so runtime/build verification was not possible in this environment.

Therefore:

- confirmed findings are based on source, SQL policies, and repository state;
- build-only issues may still exist;
- performance conclusions are structural, not measured from a production bundle/Lighthouse trace;
- live Supabase configuration and already-applied migration state were not queried.

The first successful local/CI verification after restoring tests should run:

```bash
yarn install --frozen-lockfile
npx tsc --noEmit
npm run lint
npm run format:check
npm run check:messages
npm test
npm run build
npm run test:e2e
```

Also run the Supabase database verification scripts against a disposable environment after applying the hardening migration.
