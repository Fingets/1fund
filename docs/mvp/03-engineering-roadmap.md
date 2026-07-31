# 1Fund MVP Engineering Roadmap

## 1. Delivery model

Implement the roadmap through small, dependency-aware pull requests. Do not ask one coding session to implement the complete program.

Recommended delivery order:

```text
Repository security
→ Database authorization
→ Campaign integrity
→ Reservation integrity
→ Server-side route protection
→ Critical frontend workflows
→ Reliability and accessibility
→ Test and CI completion
→ Operations and beta
→ Reservation MVP launch
```

## 2. Team model

For two engineers:

- Backend/security owner: Supabase migrations, RLS, RPCs, authorization tests, campaign and reservation invariants.
- Frontend/product owner: Next.js flows, server layouts, forms, errors, accessibility, i18n, Playwright tests.
- Shared: code review, beta testing, monitoring, operational documentation.

For one engineer, preserve the same sequence and expect approximately eight to ten weeks rather than six.

---

# Phase 0 — Repository and credential security

## Goal

Ensure the source tree and distributed archives do not expose credentials, local state, or deployment metadata.

## Required work

- Rotate any credential exposed in the uploaded archive.
- Remove `.env.local`, `.git`, `.vercel`, `.claude` local state, and Supabase temporary metadata from external archives.
- Keep `.env.example` with names and safe descriptions only.
- Add secret scanning.
- Restore deleted tests from Git history.
- Confirm the package manager and lockfile policy.
- Add a safe archive command using `git archive` or a clean allowlist.
- Normalize line-ending policy to reduce unrelated diffs.

## Suggested PR

`chore: sanitize repository and restore verification baseline`

## Acceptance criteria

- no live secret exists in a committed or distributable file;
- privileged credentials are rotated;
- CI detects committed secrets;
- test files are restored;
- the working tree has no accidental generated/local metadata.

---

# Phase 1 — Authorization and database security

## Goal

Make PostgreSQL, RLS, grants, and RPC checks the final authority for profile privacy, campaign visibility, role restrictions, ownership, account status, and financial writes.

## PR 1A — Profile privacy

- remove unconditional public select from `profiles`;
- provide owner-only full profile access;
- provide admin access through the existing admin boundary;
- create a narrow `public_profiles` projection;
- audit dependent joins, views, services, and UI queries;
- test anonymous, owner, other user, suspended user, and admin access.

## PR 1B — Campaign and child visibility

- public users see only intentionally public campaign states;
- owners see their own campaigns in every allowed state;
- admins see all campaigns;
- child tables inherit the parent campaign's visibility rule;
- test draft, submitted, active, ended, cancelled, owner, and admin cases.

## PR 1C — Role and status enforcement

Create or standardize trusted helpers such as:

- `is_active_user()`;
- `is_founder()`;
- `is_supporter()`;
- `is_admin()`;
- `owns_campaign(uuid)`.

Apply them to:

- campaign writes;
- reward, milestone, team, media, and update writes;
- reservation RPCs;
- KYC writes;
- payment and pledge paths still present in the schema.

## PR 1D — Disable legacy financial writes

- revoke direct pledge insertion;
- remove permissive pledge policies;
- revoke execution of legacy pledge RPCs;
- prevent browser-selected payment states and transaction references;
- ensure payment initiation is unavailable when the MVP feature is disabled;
- add adversarial tests.

## PR 1E — Storage policy hardening

- require authenticated active users for protected writes;
- enforce role and ownership;
- enforce object path conventions;
- preserve private KYC storage;
- validate campaign, avatar, and team image access;
- test direct object access.

## Phase acceptance criteria

- anonymous callers cannot read private profiles;
- anonymous callers cannot read unpublished campaigns;
- supporters cannot create or modify campaigns;
- founders cannot use supporter-only reservation operations;
- suspended users cannot perform protected writes;
- legacy pledge creation is inaccessible;
- storage access follows role, ownership, and privacy rules;
- database tests prove the rules.

---

# Phase 2 — Campaign domain hardening

## Goal

Make campaign creation, editing, deadlines, and lifecycle transitions transactional, consistent, and historically defensible.

## PR 2A — Transactional campaign creation

Create `create_campaign_v1(payload jsonb)` or a similarly explicit RPC that:

1. validates authenticated active founder role;
2. validates the complete payload;
3. creates a collision-safe slug;
4. inserts campaign, rewards, milestones, team, and required related data;
5. records an audit event;
6. returns the created campaign identity;
7. rolls back everything when any step fails.

Migrate the frontend service away from multi-request best-effort rollback.

## PR 2B — Transactional campaign editing and concurrency

Create `update_campaign_v1(campaign_id, expected_version, payload)` that:

- locks the campaign;
- verifies ownership and state;
- checks optimistic concurrency;
- updates allowed fields and child collections atomically;
- increments a version;
- records an audit event;
- returns a specific conflict when the submitted version is stale.

## PR 2C — Deadlines

Represent the product deadline as a local business date when that matches product semantics.

Canonical rule:

> A campaign remains open through the selected calendar date in `Asia/Tashkent`.

All open-campaign operations must use one database-level check.

## PR 2D — Lifecycle and economic terms

- replace generic status updates with explicit transition RPCs;
- enforce moderation transitions;
- prevent founders from self-approving;
- lock funding goal, deadline, currency, funding model, reward price, and reward quantity after submission unless returned to draft and re-reviewed;
- audit every material transition.

## Phase acceptance criteria

- campaign creation cannot leave partial data;
- editing cannot delete valid children and fail halfway;
- concurrent edits produce a conflict rather than silent overwrite;
- expired campaigns reject open-campaign writes;
- material terms cannot be silently changed after submission;
- lifecycle transitions are explicit and audited.

---

# Phase 3 — Reservation system stabilization

## Goal

Provide a reliable expression-of-interest workflow with no payment semantics.

## Required work

- harden `create_reservation_v1`;
- enforce supporter role and active account;
- prevent self-reservation;
- require active, non-expired campaign;
- validate reward ownership and amount minimum;
- prevent duplicate active reservations according to product policy;
- create reservation snapshots of campaign/reward terms;
- add controlled update and cancellation RPCs;
- define states: `active`, `cancelled`, `expired`, `converted`;
- keep `converted` unused until payment launch;
- build founder-facing aggregates from active reservations;
- replace payment language across UI, email, legal, analytics, and exports.

## Acceptance criteria

- expired campaigns reject reservations;
- reward IDs from other campaigns fail;
- duplicate active reservations are handled deterministically;
- cancelled reservations remain historically visible;
- founder totals represent reserved interest only;
- all critical copy says that no payment is collected.

---

# Phase 4 — Server-side route protection

## Goal

Prevent protected role UI from rendering before authorization is established, while retaining database authorization as the final boundary.

## Required work

- create server helpers such as `requireUser`, `requireActiveUser`, `requireFounder`, `requireSupporter`, and `requireAdmin`;
- protect `/founder/*`, `/supporter/*`, and `/admin/*` in server layouts or an equivalent server boundary;
- preserve session refresh in the proxy/middleware layer;
- provide a dedicated suspended-account experience;
- ensure service-role utilities remain server-only and out of browser bundles;
- test redirects and protected-render behavior.

## Acceptance criteria

- unauthorized role pages do not flash before redirect;
- suspended users cannot enter active account workflows;
- privileged clients do not enter browser bundles;
- direct API bypass still fails because RLS/RPC checks remain in place.

---

# Phase 5 — Critical frontend workflows

## Goal

Finish the minimum complete founder, supporter, and administrator journeys.

## Founder

- dashboard focused on status and next action;
- campaign draft/create/edit/preview/submit;
- moderation feedback and resubmission;
- KYC state;
- reservation-interest summary;
- campaign updates.

## Supporter

- browse and open public campaigns;
- choose reward or custom amount;
- review reservation terms;
- create, update, and cancel reservation;
- reservation history and detail;
- profile and essential notifications.

## Administrator

- MFA access;
- campaign queue and detail;
- approve/reject/request changes with reason;
- KYC queue and decision;
- user suspension/reactivation;
- reservation overview;
- audit log;
- announcements.

## Cross-cutting

- remove dead payment navigation and placeholders;
- provide loading, success, empty, validation, permission, network, and server-error states;
- ensure responsive desktop/mobile operation;
- synchronize EN/UZ/RU critical copy.

## Acceptance criteria

Each role completes its primary journey without manual database repair or hidden admin steps.

---

# Phase 6 — Reliability, validation, and accessibility

## Goal

Make failures explicit, actionable, monitored, and accessible.

## Required work

- standardize Supabase error handling;
- never convert errors into empty states;
- centralize user-safe error mapping and unexpected-error reporting;
- use shared validation schemas where appropriate;
- retain database constraints as final validation;
- centralize URL protocol/host validation;
- validate file type, size, ownership, and object path;
- connect labels, descriptions, and errors to form controls;
- support keyboard navigation and focus management;
- avoid color-only statuses;
- respect reduced motion;
- prevent sensitive KYC data from entering telemetry.

## Acceptance criteria

- operational failures are distinguishable from empty data;
- critical exceptions appear in monitoring;
- critical forms are keyboard and screen-reader usable;
- unsafe URLs and uploads are rejected.

---

# Phase 7 — Testing and CI

## Goal

Prevent authorization, lifecycle, and primary-journey regressions.

## Required work

- restore and expand Vitest tests;
- build database integration tests for every security invariant;
- create Playwright tests for founder, admin, supporter, and public visibility journeys;
- run typecheck, lint, formatting check, message parity, unit tests, database tests, build, E2E smoke tests, secret scan, and dependency scan in CI;
- protect `main` from failing merges;
- create deterministic fixtures and cleanup.

## Acceptance criteria

All sensitive rules have automated evidence, and every primary journey is covered end to end.

---

# Phase 8 — Environments and operations

## Goal

Make the product safe to operate outside development.

## Required work

- independent development, staging, and production environments;
- isolated secrets, databases, storage, auth config, and telemetry;
- email confirmation and SMTP;
- CAPTCHA/rate limits where appropriate;
- mandatory admin MFA;
- Sentry or equivalent monitoring;
- database and storage backup strategy;
- tested restore procedure;
- rollback and incident runbooks;
- monitoring for auth, campaign, reservation, KYC, permission, and server errors.

## Acceptance criteria

Staging represents production closely, alerts work, and a backup has been restored successfully.

---

# Phase 9 — Private beta

## Goal

Validate the MVP with a controlled cohort before wider release.

## Suggested cohort

- 3–5 founders;
- 15–30 supporters;
- 2–3 operators/admins;
- no real payment activity.

## Required work

- browser and mobile QA;
- slow-network and expired-session QA;
- direct API/RLS security testing;
- storage privacy testing;
- content and translation review;
- operator training;
- classification and correction of P0/P1 findings.

## Acceptance criteria

- zero open P0 security/data-loss defects;
- zero open P1 primary-flow blockers;
- users understand reservations;
- operators can moderate and support the system.

---

# Phase 10 — Reservation MVP launch

Launch only after `06-launch-checklist.md` is fully satisfied and signed off.

---

# Recommended PR sequence

1. Repository sanitation and test restoration.
2. Profile privacy and public profile projection.
3. Campaign and child-table visibility.
4. Founder/supporter/status database enforcement.
5. Legacy financial write shutdown.
6. Storage policy hardening and authorization tests.
7. Transactional campaign creation.
8. Transactional campaign editing and versioning.
9. Deadline normalization and lifecycle transitions.
10. Reservation lifecycle and snapshots.
11. Server-side role protection.
12. Founder critical workflow.
13. Supporter critical workflow.
14. Administrator critical workflow.
15. Reliability, upload, URL, and accessibility fixes.
16. Database/E2E/CI completion.
17. Staging, monitoring, backups, and runbooks.
18. Private beta corrections.

Each PR must leave the repository in a coherent, reviewable state and must not silently begin the next PR's scope.
