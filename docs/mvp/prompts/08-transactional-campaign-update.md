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

Replace multi-request campaign editing with a transactional, version-aware database operation.

## In scope

- audit current update service and editable fields by campaign state;
- define and record `update_campaign_v1` contract;
- add campaign versioning or another explicit optimistic concurrency mechanism;
- lock and validate the campaign row;
- verify ownership, role, account status, and lifecycle state;
- atomically update campaign and child collections;
- prevent silent loss of team/milestone/reward data;
- increment version and return stable conflict errors;
- migrate frontend callers and implement conflict UX;
- regenerate types;
- add transactional and concurrency tests.

## Out of scope

- complete lifecycle-transition rewrite unless required for consistent update permissions;
- payment work;
- unrelated editor redesign.

## Required tests

- owner edits allowed draft fields;
- non-owner/wrong role/suspended user fails;
- invalid child change rolls back all updates;
- stale expected version fails with conflict;
- newer data remains intact;
- simultaneous edits do not silently overwrite;
- submitted/active protected fields follow the current approved policy.
