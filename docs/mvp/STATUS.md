# 1Fund MVP Implementation Status

This file is the handoff point between Claude Code/Codex sessions. Update it in every completed implementation PR.

## Program state

- Current program: Reservation MVP hardening
- Current phase: Phase 0 — Repository and credential security
- Current review date: 2026-07-31
- Latest existing migration observed: `0027_view_security_invoker.sql`
- Payment posture: Disabled for MVP
- Repository state observed in uploaded archive: working tree includes sensitive local files and deleted tests

## Completed

- Full static project review completed.
- Reservation MVP objective defined.
- MVP scope defined.
- Engineering roadmap defined.
- Security invariants defined.
- Testing strategy defined.
- Launch checklist defined.
- Initial architectural decisions recorded.

## In progress

None. Implementation has not started under this roadmap.

## Next task

Run the repository-orientation session from:

```text
docs/mvp/prompts/00-orientation.md
```

The orientation task must verify the review findings against the current repository and produce the exact scope of the first implementation PR. It must not modify application code.

## Expected first implementation PR

```text
chore: sanitize repository and restore verification baseline
```

Expected concerns:

- credential rotation happens outside source control;
- remove sensitive/local files from distributable archives;
- restore deleted tests from Git history;
- confirm lockfile/package-manager policy;
- add secret scanning;
- avoid committing generated line-ending churn.

## Known launch blockers from review

- public access to private profile columns;
- public access to unpublished campaigns and child records;
- incomplete founder/supporter database role enforcement;
- legacy pledge writes and RPCs can create false financial data;
- deadlines not enforced consistently in write paths;
- core campaign terms editable after activation;
- campaign create/edit operations are non-transactional;
- sensitive credentials and metadata included in shared archive.

## Open questions to verify during orientation

- Which tests exist in Git HEAD and which are intentionally deleted?
- Is `yarn.lock` still the authoritative lockfile despite npm-oriented commands?
- Which production migrations have already been deployed?
- Which frontend queries currently depend on full `profiles` access?
- Which public views depend on the current campaign read policies?
- Which storage buckets are used by active MVP flows?
- Is any payment route reachable when `PAYMENTS_ENABLED` is false?
- Which operational runbooks are current versus stale?

## Required status update format after each PR

```md
## Latest completed PR

- PR/branch:
- Commit:
- Date:
- Summary:

## Database state

- Latest migration:
- Migration applied locally:
- Migration applied staging:
- Generated types current: Yes/No

## Verification

- Typecheck:
- Lint:
- Format check:
- Message check:
- Unit tests:
- Database tests:
- Build:
- E2E:

## Decisions added

- ADR identifiers or None

## Known limitations

- ...

## Current task

- ...

## Next task

- ...

## Blockers

- ...
```

## Rules

- Keep only one implementation task marked current.
- Do not mark checks as passed unless executed.
- Keep blockers explicit.
- Update the latest migration after every schema PR.
- Link decisions rather than repeating long rationale.
