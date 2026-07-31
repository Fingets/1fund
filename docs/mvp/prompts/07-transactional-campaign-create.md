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

Replace multi-request campaign creation with one validated transactional database operation.

## In scope

- audit the current `createCampaign` service and all payload types;
- define and record the `create_campaign_v1` RPC contract;
- validate active founder role and payload in the database;
- create campaign, rewards, milestones, team, and required related rows atomically;
- create a collision-safe slug without check-then-insert race;
- record an audit event where appropriate;
- return a typed success result and stable error categories;
- migrate frontend service/hook callers;
- remove best-effort delete rollback;
- regenerate database types;
- add rollback, authorization, validation, and slug-race tests.

## Contract gate

Before implementation, provide:

- exact input schema;
- output schema;
- error taxonomy;
- transaction contents;
- ownership/role checks;
- compatibility plan for existing drafts/services.

Do not allow frontend and database contracts to evolve independently.

## Out of scope

- campaign update RPC;
- deadline data migration unless strictly required by the approved contract;
- lifecycle transition redesign;
- frontend visual redesign.

## Required tests

- valid founder creation succeeds;
- supporter/suspended caller fails;
- invalid reward/milestone/team causes full rollback;
- slug collision is safe;
- no partial campaign remains after failure;
- audit behavior is correct;
- frontend handles validation and unexpected errors.
