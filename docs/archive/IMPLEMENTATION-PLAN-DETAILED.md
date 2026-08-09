# 1Fund Claude Code Implementation Plan

## Basic rule

Use a new Claude Code chat for every step.

Do not ask Claude to implement the entire roadmap together.

For every step:

1. Give Claude the roadmap file.
2. Give Claude one task only.
3. Let Claude inspect the current code.
4. Ask Claude to make a plan first.
5. After reviewing the plan, ask Claude to implement it.
6. Test the changes.
7. Commit the changes before starting the next step.

---

## Step 1 — Repository security

Give Claude:

```text
Read docs/mvp/03-engineering-roadmap.md.

Implement only Phase 0: Repository and credential security.

First inspect the repository and explain:
- what security problems currently exist;
- which files need to change;
- what files should be removed or ignored;
- what tests or CI checks need to be added.

Do not change code yet. Give me the implementation plan first.
```

After Claude gives the plan:

```text
Implement the approved Phase 0 plan.

Do not work on any other phase.

Run the relevant tests, typecheck and lint. At the end, list:
- files changed;
- commands executed;
- remaining manual actions;
- any credentials I must rotate myself.
```

Commit the result.

---

## Step 2 — Database authorization

Start a new Claude Code chat.

```text
Read docs/mvp/03-engineering-roadmap.md.

Implement only Phase 1: Authorization and database security.

Focus on:
- role helper functions;
- profile privacy;
- campaign visibility;
- founder and supporter permissions;
- admin permissions;
- suspended-user restrictions;
- legacy pledge restrictions;
- storage policies.

Inspect the existing Supabase migrations and RLS policies.

Do not change code yet. First give me:
- current security problems;
- migrations that should be created;
- tests that should be added;
- implementation order.
```

After approving the plan:

```text
Implement Phase 1 using additive migrations.

Do not modify old production migrations.
Do not implement campaign RPCs or frontend flows yet.
Add authorization tests and run them.
```

Commit the result.

---

## Step 3 — Campaign system

Start a new chat.

```text
Read docs/mvp/03-engineering-roadmap.md.

Implement only Phase 2: Campaign domain hardening.

Focus on:
- deadline_date;
- create_campaign_v1;
- update_campaign_v1;
- campaign versioning;
- economic-term locking;
- campaign lifecycle RPCs;
- validation;
- audit events.

Inspect the current campaign tables, forms, services and migrations.

First give me an implementation plan. Do not edit code yet.
```

Then:

```text
Implement the Phase 2 plan.

Use additive migrations.
Update frontend services to use the new RPCs.
Add rollback, concurrency and lifecycle tests.
Do not work on reservations yet.
```

Commit the result.

---

## Step 4 — Reservation system

Start a new chat.

```text
Read docs/mvp/03-engineering-roadmap.md.

Implement only Phase 3: Reservation system stabilization.

Focus on:
- create_reservation_v1;
- update_reservation_v1;
- cancel_reservation_v1;
- reservation snapshots;
- duplicate-reservation prevention;
- founder reservation statistics;
- removing payment terminology.

First inspect the current implementation and give me a plan.
Do not edit code yet.
```

Then:

```text
Implement the approved reservation plan.

Do not add real payments.
Add database and application tests.
Make sure founders cannot reserve their own campaigns.
```

Commit the result.

---

## Step 5 — Route protection

Start a new chat.

```text
Read docs/mvp/03-engineering-roadmap.md.

Implement only Phase 4: Server-side route protection.

Focus on:
- requireUser;
- requireActiveUser;
- requireFounder;
- requireSupporter;
- requireAdmin;
- protected layouts;
- suspended-account handling;
- Supabase client separation.

First inspect the project and give me a plan.
```

Then ask Claude to implement and test it.

Commit the result.

---

## Step 6 — Frontend flows

Do these as three separate chats.

### Founder flow

```text
Implement only the founder workflow from Phase 5.

Complete:
- founder onboarding;
- campaign list;
- campaign editor;
- preview;
- submission;
- moderation feedback;
- campaign status;
- reservation statistics.

First inspect the existing founder pages and give me a plan.
```

### Supporter flow

```text
Implement only the supporter workflow from Phase 5.

Complete:
- campaign discovery;
- campaign detail;
- reward selection;
- reservation confirmation;
- reservation history;
- update and cancellation.

First inspect the existing supporter pages and give me a plan.
```

### Admin flow

```text
Implement only the admin workflow from Phase 5.

Complete:
- moderation queue;
- campaign review;
- approve, reject and request changes;
- KYC review;
- user management;
- reservation overview;
- audit logs.

First inspect the existing admin pages and give me a plan.
```

Use a separate Git branch for each flow if they are developed in parallel.

---

## Step 7 — Quality and testing

After the main flows work, start a new chat:

```text
Read Phases 6 and 7 from docs/mvp/03-engineering-roadmap.md.

Improve only:
- error handling;
- validation;
- file uploads;
- accessibility;
- unit tests;
- database authorization tests;
- Playwright tests;
- CI checks.

First inspect the current project and list all missing items.
Then give me an implementation plan.
```

After approving the plan, let Claude implement it.

---

## Step 8 — Operations and launch

Finally:

```text
Read Phases 8, 9 and 10 from docs/mvp/03-engineering-roadmap.md.

Prepare the project for staging and private beta.

Focus on:
- environment separation;
- monitoring;
- backups;
- authentication settings;
- operational runbooks;
- beta checklist;
- launch checklist.

Do not make assumptions about external services.
Clearly separate code changes from manual dashboard actions.
First give me the plan.
```

---

# Recommended order

```text
1. Repository security
2. Database authorization
3. Campaign system
4. Reservation system
5. Route protection
6. Founder frontend
7. Supporter frontend
8. Admin frontend
9. Error handling and accessibility
10. Tests and CI
11. Staging and launch preparation
```

Never tell Claude:

```text
Implement the whole roadmap.
```

Always tell Claude:

```text
Implement only this step.
First inspect the current code and give me a plan.
Do not work outside this scope.
```
