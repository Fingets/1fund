Read and follow:

- `CLAUDE.md`
- `docs/mvp/00-mvp-objective.md`
- `docs/mvp/02-mvp-scope.md`
- `docs/mvp/04-security-invariants.md`
- `docs/mvp/05-testing-strategy.md`
- `docs/mvp/STATUS.md`
- `docs/mvp/DECISIONS.md`

Verify all assumptions against the current repository. Do not trust the static review blindly.

Starting baseline: `0031_role_status_enforcement.sql` is deployed to DEV,
generated types are current, and the database suite passes 3 files / 41 tests.
Preserve those role/status/ownership controls. Full Storage delivery and campaign
lifecycle hardening remain separate tasks.

# Task

Make the reservation MVP technically incapable of creating unverified financial records or initiating live payment flows.

## In scope

- audit `pledges`, transactions, Xazna invoices, payment routes, callbacks, RPCs, policies, grants, views, analytics, and feature flags;
- revoke direct ordinary-client pledge insertion;
- revoke legacy pledge RPC execution;
- prevent client-controlled financial status, transaction reference, captured amount, refund, payout, or settlement state;
- ensure payment initiation fails safely when the MVP flag is disabled;
- ensure campaign/reservation statistics used by MVP cannot be inflated through legacy writes;
- remove or hard-disable active raw-card/CVV UI if present;
- preserve dormant callback code only where safe and explicitly out of reach;
- add corrective migrations and adversarial tests;
- update product copy only where required to remove active false payment semantics.

## Out of scope

- enabling Xazna;
- designing the future financial ledger;
- implementing refunds or payouts;
- broad redesign of dormant finance pages;
- campaign transaction RPC work.

## Required tests

- direct pledge insert fails for ordinary authenticated users;
- legacy pledge RPC execution fails;
- direct status/transaction-reference manipulation fails;
- disabled payment initiation returns a safe unavailable result;
- no checkout URL is generated when disabled;
- MVP aggregate totals cannot be inflated through legacy pledge paths;
- reservation flow remains functional.

Treat a frontend feature flag as insufficient. Verify grants, policies, RPC execution, route behavior, and direct API access.
