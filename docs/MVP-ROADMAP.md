# 1Fund MVP Engineering Roadmap

## 1. Objective

Deliver a secure, stable, reservation-based crowdfunding MVP that allows:

- founders to create and submit campaigns;
- administrators to review and approve campaigns;
- supporters to discover campaigns and register funding interest;
- founders to see supporter demand;
- administrators to manage users, campaigns, and KYC;
- the platform team to operate the system safely.

The first MVP will **not collect real money**.

Payments, refunds, payouts, bank accounts, and settlement will remain disabled until the platform’s authorization, campaign lifecycle, operational controls, and payment reconciliation are independently validated.

---

# 2. MVP scope

## Included in the MVP

### Public platform

- Landing page
- Campaign catalogue
- Campaign detail page
- Search and filtering
- Public founder information
- Multilingual support
- Authentication flows

### Founder application

- Founder onboarding
- Founder profile
- Campaign creation
- Draft saving
- Campaign preview
- Campaign submission
- Moderation feedback
- Campaign status
- Reservation statistics
- Campaign updates

### Supporter application

- Supporter onboarding
- Supporter profile
- Campaign discovery
- Reward selection
- Reservation creation
- Reservation update
- Reservation cancellation
- Reservation history
- Notifications

### Admin application

- Admin MFA
- Campaign moderation
- User management
- KYC review
- Reservation overview
- Audit logs
- Basic platform settings
- Announcements

### Platform operations

- Staging environment
- Production environment
- CI checks
- Monitoring
- Error reporting
- Database backups
- Storage backups
- Security tests
- Operational runbooks

---

## Deferred until after MVP

- Real payment collection
- Xazna checkout
- Payment cards
- Bank-account management
- Refund processing
- Founder payouts
- Financial reconciliation
- Referral balances
- Processing fees
- Automatic reward fulfilment
- MyID integration
- Advanced analytics
- Multiple payment providers
- Automated settlement
- Tax calculations

---

# 3. Delivery assumptions

This plan assumes:

- two experienced engineers;
- one engineer focused primarily on backend, Supabase, and security;
- one engineer focused primarily on frontend and product flows;
- shared QA responsibility;
- approximately six weeks for a private beta;
- approximately eight to ten weeks for one engineer.

Suggested roles:

| Role              | Primary responsibility                                    |
| ----------------- | --------------------------------------------------------- |
| Backend engineer  | Supabase, RLS, RPCs, migrations, authorization, tests     |
| Frontend engineer | Next.js flows, forms, states, accessibility, localization |
| Product owner     | Scope decisions, moderation rules, copy approval          |
| QA owner          | Test plans, regression testing, launch acceptance         |
| DevOps owner      | Environments, CI, secrets, monitoring, backups            |

One person may perform multiple roles.

---

# Phase 0 — Repository and credential security

## Duration

1–2 days

## Goal

Ensure that the repository, shared archives, and deployment configuration do not expose credentials or local metadata.

## Tasks

### 0.1 Rotate exposed credentials

Rotate:

- Supabase service-role key;
- Supabase database password;
- any payment-provider secrets;
- any webhook secrets;
- Vercel secrets that may have been included;
- third-party API credentials found in `.env.local`.

### 0.2 Sanitize the repository

Remove or exclude:

- `.env.local`;
- `.env.production`;
- `.git`;
- `.vercel`;
- `.claude`;
- `supabase/.temp`;
- build output;
- cache directories;
- local database files;
- debug logs.

### 0.3 Add safe environment templates

Create:

```text
.env.example
.env.test.example
```

Include variable names only, never real values.

### 0.4 Add repository security tooling

Add:

- secret scanning;
- dependency vulnerability scanning;
- pull-request checks;
- protected `main` branch;
- required code review;
- required CI checks.

Recommended tools:

- Gitleaks or TruffleHog;
- GitHub Dependabot;
- `npm audit` or an equivalent scanner;
- branch protection rules.

### 0.5 Restore deleted tests

Restore the deleted test files from Git history and verify that the test commands are still valid.

## Deliverables

- rotated credentials;
- clean repository;
- safe `.env.example`;
- secret-scanning CI job;
- restored tests;
- documented archive/export process.

## Acceptance criteria

- no secret exists in the repository;
- no privileged credential exists in a generated ZIP;
- CI rejects committed secrets;
- `.env.local` remains ignored;
- the project can be shared without exposing deployment metadata.

---

# Phase 1 — Authorization and database security

## Duration

5–7 working days

## Goal

Make PostgreSQL and Supabase the final authority for every sensitive operation.

Frontend route guards should improve user experience, but security must not depend on frontend code.

## Tasks

### 1.1 Introduce role helper functions

Create reusable PostgreSQL functions:

```text
is_authenticated()
is_active_user()
is_founder()
is_supporter()
is_admin()
owns_campaign(campaign_id)
```

These functions should use authenticated user identity and trusted profile fields.

### 1.2 Protect profiles

Remove unconditional public access to the complete `profiles` table.

Create a restricted public view such as:

```text
public_profiles
```

Allowed public fields may include:

- user ID;
- display name;
- avatar;
- public biography;
- company name;
- verification indicator.

Private fields must include:

- phone;
- email preferences;
- private location;
- investment preferences;
- internal status;
- referral balance;
- KYC details;
- administrative notes.

### 1.3 Protect campaigns by lifecycle state

Anonymous users may read only campaigns with public statuses such as:

```text
active
successful
ended
```

Founders may read:

- their own drafts;
- their submitted campaigns;
- their rejected campaigns;
- their active campaigns.

Admins may read all campaigns.

### 1.4 Apply parent visibility to child tables

Apply equivalent restrictions to:

- reward tiers;
- milestones;
- team members;
- campaign updates;
- campaign media;
- campaign documents;
- reservation aggregates.

A child record must not be publicly accessible when its parent campaign is private.

### 1.5 Enforce founder operations

Only active founders should be able to:

- create campaigns;
- edit owned campaigns;
- submit owned campaigns;
- create campaign updates;
- upload campaign media.

### 1.6 Enforce supporter operations

Only active supporters should be able to:

- create reservations;
- update owned reservations;
- cancel owned reservations.

A founder must not reserve their own campaign or use supporter-only RPCs.

### 1.7 Enforce admin operations

Only admins should be able to:

- approve campaigns;
- reject campaigns;
- suspend users;
- reactivate users;
- review KYC;
- read all reservations;
- access private moderation information.

Where configured, sensitive admin functions should require AAL2/MFA.

### 1.8 Disable legacy pledge writes

Remove authenticated access to:

- direct pledge inserts;
- old pledge RPCs;
- client-controlled payment statuses;
- client-controlled captured amounts;
- client-controlled transaction references.

### 1.9 Harden storage policies

For each bucket, verify:

- authenticated user;
- active account;
- correct role;
- correct ownership;
- permitted MIME type;
- permitted object path;
- private/public access intent.

Suggested bucket structure:

```text
avatars/{userId}/...
campaigns/{campaignId}/...
kyc/{userId}/...
```

KYC objects must remain private.

## Deliverables

Create additive migrations such as:

```text
0028_mvp_authorization_hardening.sql
0029_profile_privacy.sql
0030_campaign_visibility.sql
0031_storage_policy_hardening.sql
```

Do not modify historical production migrations.

## Tests

Create database integration tests for:

- anonymous profile privacy;
- draft campaign privacy;
- founder ownership;
- supporter role restrictions;
- suspended-user restrictions;
- admin-only operations;
- disabled pledge creation;
- storage access rules.

## Acceptance criteria

- direct Supabase API calls cannot bypass role separation;
- anonymous users cannot read private profile fields;
- anonymous users cannot see unpublished campaigns;
- supporters cannot create campaigns;
- founders cannot create supporter reservations;
- suspended users cannot perform writes;
- legacy pledge writes fail;
- all authorization tests pass.

---

# Phase 2 — Campaign domain hardening

## Duration

5–7 working days

## Goal

Make campaign creation, editing, deadlines, economic terms, and lifecycle transitions consistent and transactional.

## Tasks

### 2.1 Replace timestamp deadlines with business dates

Store campaign deadline as:

```sql
deadline_date date not null
```

Evaluate campaign activity using:

```sql
deadline_date >= (now() at time zone 'Asia/Tashkent')::date
```

Define the product rule clearly:

> A campaign remains open until the end of the selected calendar date in Asia/Tashkent.

### 2.2 Create transactional campaign creation RPC

Create:

```text
create_campaign_v1(payload jsonb)
```

The RPC must:

1. validate authentication;
2. require active founder role;
3. validate all campaign fields;
4. create a unique slug;
5. insert the campaign;
6. insert reward tiers;
7. insert milestones;
8. insert team members;
9. create an audit event;
10. return the campaign record.

Any failure must roll back the entire operation.

### 2.3 Create transactional campaign update RPC

Create:

```text
update_campaign_v1(
  campaign_id uuid,
  expected_version integer,
  payload jsonb
)
```

The RPC must:

- lock the campaign row;
- validate ownership;
- validate lifecycle state;
- check the expected version;
- update permitted fields;
- update child collections;
- increment version;
- write an audit event;
- return the updated record.

### 2.4 Add optimistic concurrency

Add:

```sql
version integer not null default 1
```

When the submitted version is outdated, return a conflict rather than overwriting newer data.

### 2.5 Lock economic terms

After campaign submission, founders may not freely change:

- funding goal;
- deadline;
- funding model;
- currency;
- reward price;
- reward quantity.

For MVP, material changes should require:

1. return to draft;
2. edit;
3. resubmit;
4. admin review.

### 2.6 Create explicit lifecycle transition RPCs

Use controlled functions such as:

```text
submit_campaign_v1()
approve_campaign_v1()
reject_campaign_v1()
return_campaign_to_draft_v1()
close_expired_campaigns_v1()
```

Do not allow arbitrary status updates through generic table writes.

### 2.7 Add campaign validation rules

Validate:

- positive funding goal;
- supported currency;
- valid deadline;
- maximum campaign duration;
- required title and description;
- valid reward amounts;
- reward quantities;
- valid milestone amounts;
- allowed external URLs;
- required campaign media;
- valid team records.

## Deliverables

- transactional create RPC;
- transactional update RPC;
- lifecycle transition RPCs;
- campaign versioning;
- deadline migration;
- updated generated Supabase types;
- backend tests.

## Acceptance criteria

- campaign creation cannot leave partial child records;
- campaign updates cannot partially delete valid data;
- expired campaigns are consistently recognized;
- active terms cannot be silently changed;
- concurrent edits produce a conflict;
- all lifecycle changes are audited.

---

# Phase 3 — Reservation system stabilization

## Duration

3–5 working days

## Goal

Deliver a reliable expression-of-interest workflow without collecting money.

## Tasks

### 3.1 Harden reservation creation

Create or update:

```text
create_reservation_v1()
```

Validate:

- authenticated user;
- active supporter role;
- active campaign status;
- deadline not passed;
- supporter is not campaign owner;
- reward belongs to campaign;
- amount meets minimum;
- amount does not exceed platform limit;
- one active reservation per supporter per campaign.

### 3.2 Add reservation snapshots

Store:

```text
campaign_version
campaign_title_snapshot
funding_goal_snapshot
deadline_snapshot
reward_title_snapshot
reward_amount_snapshot
supporter_amount
currency_snapshot
```

This preserves historical meaning after campaign edits.

### 3.3 Add update and cancellation RPCs

Create:

```text
update_reservation_v1()
cancel_reservation_v1()
```

Rules:

- only reservation owner can update;
- only active reservations can be updated;
- only active reservations can be cancelled;
- all changes are audited;
- financial-status terminology is not used.

### 3.4 Define reservation states

Recommended MVP states:

```text
active
cancelled
expired
converted
```

`converted` should remain unused until payments are introduced.

### 3.5 Build reservation aggregation

Founder-visible statistics should include:

- number of active reservations;
- total intended amount;
- reservation trend;
- reward popularity;
- cancellation count.

Clearly label all values as:

```text
Reserved interest
Potential funding
Not yet collected
```

### 3.6 Rewrite payment-related copy

Remove misleading terminology:

- paid;
- charged;
- captured;
- refunded;
- payout;
- transaction completed.

Use:

- reserved;
- intended amount;
- funding interest;
- reservation cancelled;
- no payment collected.

## Deliverables

- hardened reservation RPCs;
- reservation snapshots;
- reservation history;
- founder aggregate statistics;
- updated product copy;
- tests.

## Acceptance criteria

- expired campaigns reject reservations;
- founders cannot reserve their own campaigns;
- rewards from another campaign cannot be selected;
- duplicate active reservations are prevented;
- cancelled reservations are preserved historically;
- every page clearly states that no payment is collected.

---

# Phase 4 — Server-side route protection and application architecture

## Duration

3–5 working days

## Goal

Move authentication and role checks into server-side layouts while retaining database enforcement.

## Tasks

### 4.1 Create server access helpers

Create helpers such as:

```text
requireUser()
requireActiveUser()
requireFounder()
requireSupporter()
requireAdmin()
```

### 4.2 Protect role-specific layouts

Apply server-side protection to:

```text
/founder/*
/supporter/*
/admin/*
```

### 4.3 Add suspended-account handling

Create a dedicated suspended-account page with:

- clear explanation;
- support contact;
- blocked write access;
- safe logout option.

### 4.4 Prevent protected UI flashes

The application should not briefly render founder or admin content before redirecting.

### 4.5 Standardize Supabase clients

Clearly separate:

- browser client;
- server client;
- middleware client;
- privileged server-only client.

The service-role client must never be imported by browser-compatible modules.

## Deliverables

- server access utility;
- protected layouts;
- suspended-account flow;
- cleaned client boundaries;
- tests for redirects.

## Acceptance criteria

- unauthorized users are redirected before protected pages render;
- suspended users cannot reach active account screens;
- privileged clients cannot enter the browser bundle;
- database RLS remains the final protection layer.

---

# Phase 5 — Critical frontend workflows

## Duration

5–7 working days

## Goal

Complete the minimum founder, supporter, and admin journeys with robust loading, empty, error, and success states.

## 5.1 Founder workflow

### Required journey

```text
Register
→ complete founder profile
→ create campaign
→ save draft
→ preview
→ submit
→ receive moderation feedback
→ correct campaign if required
→ become active
→ view reservations
```

### Required pages

- Founder dashboard
- Campaign list
- Campaign editor
- Campaign preview
- Campaign status
- Moderation feedback
- Reservation summary
- Campaign updates
- Profile and KYC

### Founder dashboard priorities

Display:

1. campaign state;
2. required next action;
3. moderation feedback;
4. reservation totals;
5. campaign deadline;
6. recent updates.

Do not prioritize decorative financial charts.

---

## 5.2 Supporter workflow

### Required journey

```text
Register
→ complete supporter profile
→ browse campaigns
→ open campaign
→ select reward or custom amount
→ review reservation
→ confirm
→ update or cancel reservation
```

### Required pages

- Campaign directory
- Campaign detail
- Reservation confirmation
- Reservation history
- Reservation detail
- Profile
- Notifications
- KYC where required

---

## 5.3 Admin workflow

### Required journey

```text
Login with MFA
→ open moderation queue
→ inspect campaign
→ approve, reject, or request changes
→ audit action
```

### Required pages

- Admin dashboard
- Campaign moderation queue
- Campaign moderation detail
- KYC queue
- KYC detail
- User search
- User detail
- Reservation overview
- Audit log
- Announcements

Every sensitive admin action should include:

- confirmation dialog;
- optional or required reason;
- visible success/error result;
- audit record;
- permission check.

## Deliverables

- complete critical user journeys;
- consistent navigation;
- responsive layout;
- clear lifecycle states;
- no dead buttons;
- no placeholder financial functionality.

## Acceptance criteria

- each role can complete its primary journey without manual database intervention;
- all disabled features are removed from navigation;
- no screen suggests that real payment has occurred;
- mobile and desktop workflows are usable.

---

# Phase 6 — Reliability, validation, and accessibility

## Duration

4–5 working days

## Goal

Ensure application failures are visible, actionable, and accessible.

## Tasks

### 6.1 Standardize query handling

Every Supabase query must handle:

```text
loading
success
empty
permission denied
validation failure
network failure
server failure
```

Do not convert query errors into empty states.

### 6.2 Introduce centralized error utilities

Create:

```text
AppError
mapSupabaseError()
reportUnexpectedError()
getUserSafeErrorMessage()
```

### 6.3 Integrate error monitoring

Add Sentry or an equivalent tool for:

- client exceptions;
- server exceptions;
- failed route handlers;
- failed RPC calls;
- release tracking.

Do not send private KYC information to monitoring tools.

### 6.4 Standardize validation

Use one validation source where practical, such as Zod schemas shared between:

- client forms;
- server actions;
- route handlers;
- RPC payload construction.

Database constraints remain mandatory.

### 6.5 Validate URLs

Centralize campaign URL validation.

Allow only approved protocols and, where appropriate, approved hosts.

Reject:

```text
javascript:
data:
file:
vbscript:
```

### 6.6 Improve file uploads

Validate:

- maximum size;
- MIME type;
- extension;
- image dimensions where relevant;
- role;
- ownership;
- account status;
- generated object path.

### 6.7 Improve accessibility

Ensure:

- every input has a connected label;
- descriptions use `aria-describedby`;
- errors use `aria-invalid`;
- form errors are announced;
- dialogs trap focus;
- buttons have clear names;
- keyboard navigation works;
- status is not represented only by colour;
- sufficient contrast is maintained;
- reduced-motion preferences are respected.

## Deliverables

- standardized error handling;
- monitoring integration;
- centralized validation;
- safer uploads;
- accessibility fixes;
- updated shared form components.

## Acceptance criteria

- operational errors never appear as empty data;
- critical frontend exceptions appear in monitoring;
- all critical forms work with keyboard navigation;
- screen readers can associate labels and errors;
- unsafe URLs are rejected;
- invalid uploads fail before storage.

---

# Phase 7 — Testing and CI

## Duration

4–6 working days

This phase can run in parallel with Phases 2–6.

## Goal

Prevent authorization, lifecycle, and critical-flow regressions.

## 7.1 Database integration tests

Required tests:

1. anonymous users cannot read private profiles;
2. anonymous users cannot read draft campaigns;
3. founders can edit only owned drafts;
4. supporters cannot create campaigns;
5. founders cannot create reservations;
6. suspended users cannot write;
7. expired campaigns reject reservations;
8. submitted economic terms are immutable;
9. direct pledge inserts fail;
10. legacy pledge RPCs fail;
11. campaign creation rolls back on invalid child data;
12. concurrent campaign updates detect conflicts;
13. admin operations require admin access;
14. KYC files remain private.

## 7.2 Unit tests

Test:

- amount parsing;
- date and timezone handling;
- campaign payload validation;
- reward validation;
- URL validation;
- password validation;
- role helpers;
- error mapping;
- translation completeness;
- reservation state transitions.

## 7.3 End-to-end tests

### Founder test

```text
Register
→ create campaign
→ save draft
→ submit campaign
```

### Admin test

```text
Login with MFA
→ review campaign
→ approve campaign
```

### Supporter test

```text
Register
→ browse active campaign
→ reserve
→ update reservation
→ cancel reservation
```

### Visibility test

```text
Anonymous user
→ cannot open unpublished campaign
→ can open approved active campaign
```

## 7.4 CI pipeline

Required CI sequence:

```text
install
typecheck
lint
format check
translation check
unit tests
database tests
production build
Playwright smoke tests
secret scan
dependency scan
```

## Deliverables

- restored and expanded tests;
- CI configuration;
- test fixtures;
- deterministic test data;
- documented local test commands.

## Acceptance criteria

- all required checks run on every pull request;
- `main` cannot be merged when checks fail;
- critical authorization rules have regression coverage;
- end-to-end tests cover all three primary roles.

---

# Phase 8 — Environments, monitoring, and operations

## Duration

3–5 working days

## Goal

Make the platform operable outside the development environment.

## Tasks

### 8.1 Separate environments

Create independent:

- development;
- staging;
- production.

Each must use separate:

- Supabase project or isolated database;
- storage buckets;
- environment variables;
- authentication configuration;
- monitoring environment;
- email configuration.

### 8.2 Configure authentication

Enable:

- email confirmation;
- password-reset flow;
- CAPTCHA or bot protection;
- rate limits;
- secure redirect allowlist;
- mandatory admin MFA.

### 8.3 Configure monitoring

Track:

- registration failures;
- login failures;
- campaign-create failures;
- campaign-submit failures;
- moderation failures;
- reservation failures;
- KYC upload failures;
- permission-denied spikes;
- elevated error rates.

### 8.4 Configure backups

Implement:

- regular database backups;
- storage backup strategy;
- retention policy;
- documented restore process;
- test restore before launch.

### 8.5 Create operational runbooks

Create procedures for:

- suspending a compromised account;
- restoring a database;
- rolling back a deployment;
- handling a failed migration;
- removing an unsafe campaign;
- responding to exposed credentials;
- responding to unavailable storage;
- responding to elevated errors.

## Deliverables

- staging environment;
- production environment;
- monitoring dashboards;
- alerts;
- backup configuration;
- restore report;
- operational runbooks.

## Acceptance criteria

- staging closely matches production;
- production secrets are isolated;
- backup restoration has been tested;
- platform errors generate alerts;
- rollback procedures are documented and tested.

---

# Phase 9 — Private beta readiness

## Duration

3–5 working days

## Goal

Validate the complete MVP with a small controlled group before public release.

## Tasks

### 9.1 Internal QA

Test:

- Chrome;
- Safari;
- Firefox;
- Android mobile;
- iPhone mobile;
- slow network;
- expired sessions;
- permission failures;
- duplicate submissions;
- browser refresh during forms.

### 9.2 Security review

Perform:

- RLS verification;
- direct Supabase API testing;
- role-bypass attempts;
- object-storage access tests;
- URL injection tests;
- XSS review;
- service-role bundle inspection;
- dependency scan;
- admin authorization review.

### 9.3 Content review

Verify:

- reservation wording;
- privacy policy;
- terms of use;
- KYC explanation;
- campaign moderation rules;
- contact information;
- Uzbek, Russian, and English translations.

### 9.4 Invite-only pilot

Recommended initial cohort:

- 3–5 founders;
- 15–30 supporters;
- 2–3 administrators or operators;
- no real payments.

Collect:

- campaign-creation completion rate;
- moderation turnaround time;
- reservation conversion;
- reservation cancellation rate;
- user-reported confusion;
- support requests;
- technical errors.

### 9.5 Fix launch-blocking findings

Categorize beta findings:

```text
P0 — security or data-loss issue
P1 — blocks a primary journey
P2 — serious usability issue
P3 — polish or improvement
```

Public launch requires zero open P0 and P1 issues.

## Deliverables

- QA report;
- security report;
- beta feedback report;
- prioritized fixes;
- launch approval checklist.

## Acceptance criteria

- founder, admin, and supporter flows pass end to end;
- no P0 or P1 issue remains;
- no private data leakage is found;
- users understand that reservations do not collect money;
- operators can handle moderation and support.

---

# Phase 10 — Reservation MVP launch

## Goal

Release the platform publicly or to a wider controlled audience.

## Launch checklist

### Security

- credentials rotated;
- secret scanning enabled;
- RLS tests passing;
- unpublished campaigns private;
- private profile data protected;
- legacy pledge writes disabled;
- storage policies tested;
- admin MFA required.

### Campaign lifecycle

- transactional campaign creation;
- transactional campaign update;
- campaign versioning;
- deadline rules implemented;
- economic terms protected;
- moderation transitions controlled.

### Reservations

- reservation RPCs secured;
- expired campaigns blocked;
- reservation snapshots stored;
- updates and cancellations audited;
- copy clearly states that no payment is collected.

### Quality

- typecheck passing;
- lint passing;
- build passing;
- unit tests passing;
- database tests passing;
- E2E tests passing;
- accessibility checks completed.

### Operations

- staging validated;
- production configured;
- monitoring enabled;
- backups configured;
- restore tested;
- rollback process documented;
- support process assigned.

---

# 4. Recommended pull-request sequence

Avoid one enormous refactor. Use focused pull requests.

## PR 1

```text
chore: rotate credentials and sanitize repository
```

Includes:

- environment cleanup;
- secret scanning;
- test restoration;
- archive script;
- CI protection.

## PR 2

```text
security: restrict profile and campaign visibility
```

Includes:

- public profile view;
- profile RLS;
- campaign RLS;
- child-table visibility;
- authorization tests.

## PR 3

```text
security: enforce founder and supporter roles
```

Includes:

- role helper functions;
- campaign-role enforcement;
- reservation-role enforcement;
- suspended-user checks.

## PR 4

```text
security: disable legacy financial writes
```

Includes:

- revoke pledge inserts;
- revoke old pledge RPCs;
- payment server kill switch;
- related tests.

## PR 5

```text
feat: add transactional campaign creation
```

Includes:

- `create_campaign_v1`;
- payload validation;
- rollback tests;
- frontend service migration.

## PR 6

```text
feat: add transactional campaign editing and versioning
```

Includes:

- `update_campaign_v1`;
- optimistic concurrency;
- economic-term restrictions;
- audit events.

## PR 7

```text
fix: normalize campaign deadlines
```

Includes:

- `deadline_date`;
- timezone logic;
- expired-campaign enforcement;
- migration and tests.

## PR 8

```text
feat: harden reservation lifecycle
```

Includes:

- reservation RPCs;
- snapshots;
- update/cancel operations;
- aggregate statistics.

## PR 9

```text
refactor: protect role routes on the server
```

Includes:

- server access helpers;
- protected layouts;
- suspended-account handling.

## PR 10

```text
feat: complete MVP founder supporter and admin flows
```

Includes:

- critical pages;
- lifecycle states;
- disabled payment UI removal;
- updated product copy.

## PR 11

```text
fix: standardize errors forms uploads and accessibility
```

Includes:

- error handling;
- validation;
- URL controls;
- upload controls;
- accessible form components.

## PR 12

```text
test: add authorization and end-to-end coverage
```

Includes:

- database tests;
- E2E tests;
- CI enforcement;
- fixtures.

## PR 13

```text
ops: add staging monitoring backups and launch runbooks
```

Includes:

- environments;
- monitoring;
- alerts;
- backup verification;
- operational documentation.

---

# 5. Suggested six-week schedule

## Week 1 — Security foundation

- rotate credentials;
- sanitize repository;
- restore tests;
- protect profiles;
- protect campaign visibility;
- enforce role restrictions;
- disable legacy pledge writes.

### Week 1 outcome

The system no longer exposes private data or allows obvious API-level role bypasses.

---

## Week 2 — Campaign integrity

- transactional campaign creation;
- transactional campaign updates;
- campaign versioning;
- campaign lifecycle RPCs;
- economic-term restrictions;
- deadline normalization.

### Week 2 outcome

Campaign data is consistent, auditable, and protected from partial writes and silent overwrites.

---

## Week 3 — Reservation workflow

- reservation validation;
- reservation snapshots;
- update and cancellation;
- founder reservation aggregates;
- payment terminology removal;
- server-side role layouts.

### Week 3 outcome

Supporters can safely express interest without generating fake financial records.

---

## Week 4 — Product-flow completion

- finish founder flow;
- finish supporter flow;
- finish admin moderation flow;
- improve errors and empty states;
- accessibility fixes;
- localization review;
- upload and URL validation.

### Week 4 outcome

All primary journeys can be completed on desktop and mobile.

---

## Week 5 — Testing and operations

- database authorization tests;
- unit tests;
- Playwright journeys;
- CI enforcement;
- staging deployment;
- monitoring;
- backups;
- operational runbooks.

### Week 5 outcome

The team can detect regressions and operate the platform safely.

---

## Week 6 — Private beta

- internal QA;
- security testing;
- content review;
- invite-only beta;
- fix P0/P1 issues;
- launch decision.

### Week 6 outcome

The product is ready for a controlled reservation MVP launch.

---

# 6. Work that can run in parallel

## Backend track

- RLS and authorization;
- campaign RPCs;
- reservation RPCs;
- lifecycle rules;
- migrations;
- database tests;
- monitoring and backups.

## Frontend track

- server-side layouts;
- founder workflow;
- supporter workflow;
- admin workflow;
- error states;
- accessibility;
- localization;
- Playwright tests.

## Shared track

- product terminology;
- moderation rules;
- launch documentation;
- beta testing;
- prioritization of issues.

---

# 7. MVP success metrics

Track these during private beta and launch.

## Founder metrics

- registration completion rate;
- campaign draft completion rate;
- submission rate;
- average time to submit;
- moderation rejection rate;
- average moderation turnaround time.

## Supporter metrics

- campaign-detail views;
- reservation-start rate;
- reservation-completion rate;
- cancellation rate;
- average intended amount;
- reward selection distribution.

## Operational metrics

- failed RPC rate;
- authorization-denied rate;
- campaign submission failures;
- reservation failures;
- KYC upload failures;
- error-free session rate;
- moderation backlog;
- support-ticket volume.

## MVP validation targets

Initial targets can be:

- at least 70% of invited founders complete a draft;
- at least 50% of completed drafts are submitted;
- at least 90% of submitted campaigns receive a moderation decision within two business days;
- at least 10% of campaign-detail viewers create a reservation;
- fewer than 5% of primary-flow attempts fail technically;
- zero confirmed private-data leaks;
- zero unauthorized role escalations.

These targets should be adjusted after observing real pilot behaviour.

---

# 8. Payment-enabled phase

Do not begin this phase until the reservation MVP is stable.

## Entry criteria

- stable reservation MVP;
- verified demand;
- payment-provider contract;
- legal and compliance review;
- documented refund rules;
- documented payout rules;
- defined campaign-success model;
- financial reconciliation owner;
- tested operational support process.

## Payment phase workstreams

### Payment creation

- server-created invoices;
- provider-hosted card collection;
- no raw card or CVV storage;
- payment intent lifecycle;
- idempotency keys.

### Provider callbacks

- signature verification;
- timing-safe secret comparison;
- row locking;
- duplicate callback handling;
- amount and currency verification;
- replay protection.

### Financial ledger

Introduce an immutable ledger rather than relying only on pledge status.

Suggested entries:

```text
authorization
capture
refund
fee
payout
adjustment
chargeback
```

### Reconciliation

Create:

- provider transaction import;
- internal-versus-provider comparison;
- mismatch queue;
- manual resolution workflow;
- daily reconciliation report.

### Refunds and payouts

Define:

- refund eligibility;
- partial refund support;
- payout schedule;
- platform fees;
- failed payout handling;
- manual review;
- audit requirements.

### Payment testing

Test:

- duplicate callbacks;
- out-of-order callbacks;
- incorrect amount;
- incorrect currency;
- expired campaign;
- failed capture;
- partial refund;
- duplicate refund;
- provider timeout;
- replay attack;
- reconciliation mismatch.

The payment phase should be planned as a separate release, not as a final task inside the reservation MVP.

---

# 9. Decision rules during implementation

Use these rules to control scope:

1. Security and data integrity always take priority over UI polish.
2. Database authorization takes priority over frontend role checks.
3. Critical user journeys take priority over dashboard analytics.
4. Transactional operations take priority over optimistic frontend workarounds.
5. Operational clarity takes priority over architectural novelty.
6. Any feature that implies real money remains disabled until payment readiness is complete.
7. No new major feature should be added during the six-week MVP cycle.
8. Every migration must include a rollback or remediation plan.
9. Every sensitive rule must have an automated test.
10. No P0 or P1 issue may remain at launch.

---

# 10. Final MVP definition of done

The reservation MVP is complete only when:

- private profile fields are protected;
- unpublished campaigns are protected;
- founder, supporter, and admin roles are enforced in PostgreSQL;
- suspended users cannot write;
- legacy pledge paths are disabled;
- payment paths are disabled beyond the UI;
- campaign creation is transactional;
- campaign editing is transactional;
- campaign deadlines are timezone-safe;
- economic terms are protected after submission;
- reservations are validated and snapshotted;
- primary role journeys work end to end;
- errors are visible and monitored;
- critical forms are accessible;
- authorization tests pass;
- E2E tests pass;
- staging matches production;
- backups can be restored;
- administrators have operational runbooks;
- no P0 or P1 issue remains;
- all public copy clearly states that reservations do not collect money.
