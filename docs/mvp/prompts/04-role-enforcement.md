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

Enforce founder, supporter, administrator, account-status, and ownership rules in PostgreSQL/RLS/RPCs.

## In scope

- audit current role helpers and `profiles.role/status` handling;
- create or standardize `is_active_user`, `is_founder`, `is_supporter`, `is_admin`, and ownership helpers where useful;
- require active founder role for campaign and child writes;
- require active supporter role for reservation operations;
- preserve admin authorization and AAL2 behavior;
- prevent suspended users from protected writes;
- ensure signup/profile updates cannot escalate privileges;
- add a corrective migration and integration tests;
- update generated types if needed.

## Required security review before editing

Map every active write path for:

- campaigns;
- reward tiers;
- milestones;
- team members;
- campaign updates/media;
- reservations;
- KYC;
- admin operations.

## Out of scope

- profile public projection if already merged;
- campaign public-state visibility if already merged;
- legacy finance shutdown, except do not weaken it;
- transactional campaign rewrite;
- frontend route protection.

## Required tests

- supporter cannot create/update campaign data;
- founder can write only owned allowed campaign data;
- founder cannot use supporter reservation operations;
- supporter can use allowed reservation operations;
- suspended founder/supporter writes fail;
- non-owner writes fail;
- ordinary user cannot call admin operations;
- admin AAL2 behavior remains correct.
