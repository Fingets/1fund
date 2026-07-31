# Session 0 — Repository orientation and roadmap validation

You are the lead software architect and security engineer for the 1Fund reservation-based crowdfunding MVP.

This is a read-only orientation task. Do not modify application code, migrations, configuration, tests, lockfiles, or generated files.

Read:

- `CLAUDE.md`
- `docs/mvp/00-mvp-objective.md`
- `docs/mvp/01-current-project-review.md`
- `docs/mvp/02-mvp-scope.md`
- `docs/mvp/03-engineering-roadmap.md`
- `docs/mvp/04-security-invariants.md`
- `docs/mvp/05-testing-strategy.md`
- `docs/mvp/06-launch-checklist.md`
- `docs/mvp/STATUS.md`
- `docs/mvp/DECISIONS.md`

Use read-only subagents in parallel to inspect:

1. database schema, migrations, RLS, grants, views, triggers, and RPCs;
2. frontend/server auth and role boundaries;
3. campaign create/edit services and lifecycle logic;
4. reservation, pledge, Xazna, and statistics paths;
5. storage buckets and policies;
6. tests, CI, package manager, generated types, and operational documentation.

Required report:

1. Current architecture and active product posture.
2. Confirmation, correction, or rejection of every P0/P1 review finding.
3. Exact files and database objects involved in each confirmed finding.
4. Existing controls that must be preserved.
5. Stale documentation or assumptions.
6. Dependency graph for the proposed PR sequence.
7. Work that may run in parallel safely.
8. Work that must remain sequential.
9. Existing tests in Git history and current working tree.
10. Exact scope, exclusions, expected files, commands, and acceptance criteria for the first implementation PR.
11. Any credential-rotation action that must happen outside source control.
12. Open questions requiring a human product or infrastructure decision.

Do not implement fixes.

Do not produce generic advice. Ground every finding in actual repository files, SQL objects, routes, services, or tests.

At the end, provide a proposed update for `docs/mvp/STATUS.md`, but do not edit it unless explicitly instructed after the report is reviewed.
