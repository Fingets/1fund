Read and follow:

- `CLAUDE.md`
- `docs/mvp/00-mvp-objective.md`
- `docs/mvp/02-mvp-scope.md`
- `docs/mvp/04-security-invariants.md`
- `docs/mvp/05-testing-strategy.md`
- `docs/mvp/STATUS.md`
- `docs/mvp/DECISIONS.md`

Verify all assumptions against the current repository. Do not trust the static review blindly.

# Task

Complete the MVP verification pipeline and operational readiness baseline.

This work should be split into focused PRs when necessary: database tests, E2E/CI, and operations.

## Testing and CI scope

- restore/complete Vitest suites;
- implement database integration tests for all security invariants;
- implement Playwright founder/admin/supporter/public journeys;
- create deterministic test fixtures and cleanup;
- run typecheck, lint, format check, message parity, unit, database, build, E2E, secret, and dependency checks in CI;
- protect main through documented required checks;
- report unexecuted checks honestly.

## Operations scope

- document isolated development/staging/production configuration;
- verify auth email confirmation, redirect allowlists, CAPTCHA/rate limits, and admin MFA;
- finish Sentry/monitoring configuration and alert definitions;
- document database/storage backup strategy;
- execute and record a restore test;
- create rollback, failed-migration, credential-exposure, compromised-account, unsafe-campaign, and elevated-error runbooks;
- prepare private-beta checklist and metrics.

## Out of scope

- public launch before checklist completion;
- payment enablement;
- broad infrastructure replacement without a proven blocker.

## Required final output

Map every item in `06-launch-checklist.md` to:

- completed evidence;
- open task;
- owner;
- blocker;
- accepted risk, if any.
