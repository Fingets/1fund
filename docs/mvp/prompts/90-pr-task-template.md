# Reusable bounded PR prompt

You are implementing one bounded pull request for the 1Fund reservation-based crowdfunding MVP.

## Task

[One sentence describing the exact result]

## Required context

Read:

- `CLAUDE.md`
- `docs/mvp/00-mvp-objective.md`
- `docs/mvp/02-mvp-scope.md`
- `docs/mvp/04-security-invariants.md`
- `docs/mvp/05-testing-strategy.md`
- `docs/mvp/STATUS.md`
- `docs/mvp/DECISIONS.md`

Verify all assumptions against the current repository.

## In scope

- [Concrete change]
- [Concrete change]
- [Tests]
- [Documentation/status]

## Out of scope

- [Explicit exclusion]
- [Explicit exclusion]
- The next roadmap task

## Investigation gate

Before editing, report:

1. Current implementation.
2. Relevant files and database objects.
3. Security/data-integrity boundaries.
4. Proposed contract or behavior.
5. Expected files to change.
6. Migration strategy.
7. Test plan including negative cases.
8. Risks and compatibility concerns.
9. Explicit exclusions.

Do not edit until the plan is coherent and repository-grounded.

## Implementation rules

- Do not modify historical migrations.
- Add corrective migrations.
- Enforce authorization in PostgreSQL/RLS/RPCs.
- Do not rely only on frontend checks.
- Avoid unrelated refactoring or formatting churn.
- Regenerate database types after schema changes.
- Keep real payments disabled.
- Do not let client input define authoritative financial state.
- Stop and report when a repository contradiction changes the approved contract.

## Required tests

- [Positive case]
- [Anonymous case]
- [Correct role]
- [Wrong role]
- [Owner]
- [Non-owner]
- [Suspended user]
- [Admin where applicable]
- [Failure/rollback/concurrency case]

## Required verification

Run relevant:

- database tests;
- unit tests;
- typecheck;
- lint;
- format check;
- message check;
- build;
- E2E.

State exact reasons for anything not executed.

## Final review

- inspect complete diff;
- check RLS and grants;
- check `SECURITY DEFINER` safety;
- check browser/server boundaries;
- check generated types;
- remove debug output and unrelated changes;
- update `STATUS.md`;
- update `DECISIONS.md` for durable decisions.

## Required final report

1. Summary.
2. Files changed.
3. Database objects changed.
4. Security/domain properties enforced.
5. Tests added or updated.
6. Commands executed and results.
7. Known limitations.
8. Manual verification.
9. Recommended next PR.

Do not continue into the next task.
