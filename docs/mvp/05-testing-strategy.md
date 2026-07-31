# 1Fund MVP Testing Strategy

## 1. Purpose

Testing must provide evidence that security invariants, domain rules, and primary user journeys continue to hold after every migration and feature change.

The most important tests are not snapshots of visual components. They are adversarial authorization tests, transactional data-integrity tests, and end-to-end role journeys.

## 2. Test layers

### Layer A — Static checks

Run on every pull request:

- TypeScript typecheck;
- ESLint;
- Prettier check;
- translation/message parity check;
- production build;
- secret scan;
- dependency vulnerability scan.

Current project commands include:

```bash
npx tsc --noEmit
npm run lint
npm run format:check
npm run check:messages
npm run build
```

Use the repository's approved package manager consistently after confirming the lockfile policy.

### Layer B — Unit tests

Use Vitest for deterministic pure logic:

- password policy;
- amount parsing and limits;
- deadline conversion and open-campaign calculation;
- URL protocol and host validation;
- campaign payload validation;
- reward validation;
- reservation-state transitions;
- Supabase error mapping;
- formatting helpers;
- i18n key and ICU behavior;
- payment callback parsing where dormant code remains.

### Layer C — Database integration tests

Use a dedicated local or test Supabase environment. Tests must call the database under different authenticated identities and roles rather than only inspecting SQL text.

Required suites:

#### Profile privacy

- anonymous select of private profile columns fails;
- anonymous public profile projection returns only allowlisted fields;
- owner reads full profile;
- other user cannot read private profile;
- user cannot update role/status/verification;
- admin reads appropriate private data;
- suspended user cannot perform protected updates.

#### Campaign visibility

- anonymous cannot read draft, submitted, rejected, or other private campaign states;
- anonymous can read active/public states;
- owner can read their own private campaign;
- non-owner cannot read it;
- admin can read it;
- child records follow parent visibility.

#### Role enforcement

- supporter cannot insert or update campaign data;
- founder can create allowed campaign data;
- founder cannot use supporter reservation RPC;
- supporter can use reservation RPC;
- suspended founder/supporter writes fail;
- ordinary user cannot call admin RPCs;
- admin AAL2 behavior is tested where required.

#### Legacy finance shutdown

- direct pledge insert fails;
- legacy pledge RPC execution fails;
- browser role cannot set captured/authorized states;
- disabled payment initiation returns a safe unavailable error;
- campaign statistics cannot be inflated through legacy writes.

#### Campaign transactions

- invalid reward rolls back campaign creation;
- invalid milestone rolls back campaign creation;
- invalid team member rolls back campaign creation;
- slug collision is handled safely;
- update failure preserves previous children;
- stale version returns conflict;
- non-owner update fails;
- submitted/active economic-term mutation fails;
- allowed draft edit succeeds.

#### Deadlines and lifecycle

- campaign remains open through selected `Asia/Tashkent` date;
- campaign is closed after that date;
- expired campaign rejects reservation;
- invalid status transition fails;
- founder self-approval fails;
- admin allowed transition succeeds and is audited.

#### Reservations

- active supporter creates valid reservation;
- founder cannot reserve;
- campaign owner cannot reserve own campaign;
- reward from another campaign fails;
- amount below reward minimum fails;
- expired or non-active campaign fails;
- duplicate policy is enforced;
- owner updates and cancels;
- non-owner update/cancel fails;
- snapshot fields preserve original terms;
- founder aggregate reflects only valid active reservations.

#### Storage

- owner can upload to allowed path;
- another user cannot overwrite it;
- suspended user cannot upload;
- wrong role cannot upload protected campaign material;
- anonymous cannot access private KYC object;
- authorized reviewer access behaves as designed;
- public media exposure matches campaign visibility policy.

### Layer D — Component and integration tests

Use when a shared component contains meaningful behavior:

- accessible form-field association;
- error summary and focus behavior;
- disabled submit and duplicate prevention;
- status labels;
- reservation review semantics;
- campaign conflict UI;
- suspended-account UI.

Avoid excessive tests for static markup.

### Layer E — Playwright E2E

Required journeys:

#### Founder

```text
register
→ confirm/login
→ complete profile/KYC state
→ create campaign
→ save/preview
→ submit
→ view submitted state
```

#### Administrator

```text
login
→ satisfy MFA fixture
→ open campaign queue
→ inspect submitted campaign
→ request changes or approve
→ verify audit record
```

#### Supporter

```text
register/login
→ browse active campaign
→ create reservation
→ view history
→ update reservation
→ cancel reservation
```

#### Public visibility

```text
anonymous cannot open unpublished campaign
anonymous can open approved campaign
private profile data is absent from public surfaces
```

#### Failure behavior

- lost network or RPC failure is not shown as empty state;
- expired session redirects safely;
- stale campaign edit shows conflict;
- duplicate submit does not create duplicate data.

## 3. Test data and fixtures

Create deterministic identities:

- `founder_a_active`;
- `founder_b_active`;
- `supporter_a_active`;
- `supporter_b_active`;
- `founder_suspended`;
- `supporter_suspended`;
- `admin_active_aal2`;
- `admin_active_no_aal2` where test infrastructure permits.

Create deterministic campaign states:

- draft owned by founder A;
- submitted owned by founder A;
- active owned by founder A;
- expired but still active for invariant testing;
- ended/successful public campaign;
- private campaign owned by founder B.

Fixtures must be isolated from production and cleaned deterministically.

## 4. Migration verification

For every migration:

1. apply from a clean database;
2. apply on top of the current migration chain;
3. run generated-type update when schema changes;
4. run relevant database tests;
5. inspect grants, policies, functions, triggers, views, and dependencies;
6. document rollback or forward-remediation strategy;
7. verify existing data migration assumptions.

Do not validate RLS only by reading policy definitions. Execute requests under actual roles.

## 5. CI pipeline

Recommended sequence:

```text
checkout
→ install with locked dependencies
→ secret scan
→ typecheck
→ lint
→ format check
→ message parity
→ unit tests
→ start test Supabase
→ apply migrations
→ database integration tests
→ production build
→ Playwright smoke tests
→ dependency scan
```

Protect `main` so required checks cannot be bypassed casually.

## 6. Evidence required in every PR

The final PR report must list:

- commands actually executed;
- pass/fail result;
- tests added or updated;
- tests intentionally not run and exact reason;
- manual verification performed;
- known unverified behavior.

Do not write “all tests pass” when a command was not executed.

## 7. Review test

Security-sensitive PRs require a separate read-only review session that attempts to find:

- RLS bypasses;
- unsafe grants;
- missing role/status checks;
- owner-check mistakes;
- `SECURITY DEFINER` search-path mistakes;
- view security mistakes;
- partial transaction risks;
- missing negative tests;
- unintended public fields;
- stale frontend assumptions.

## 8. Launch test gate

Launch requires:

- all static checks passing;
- all database security tests passing;
- all critical unit tests passing;
- all primary E2E journeys passing;
- successful staging smoke test;
- successful backup restore exercise;
- zero open P0 or P1 defects.
