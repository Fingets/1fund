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

Implement the repository and credential-hygiene baseline for the 1Fund MVP.

## In scope

- identify and remove sensitive/local artifacts from source-distribution workflows;
- add or repair safe `.gitignore` and archive/export behavior;
- add a safe source archive command or script;
- restore deleted tests from Git history when they are valid for the current project;
- confirm and document the authoritative package manager and lockfile;
- add secret scanning to CI or a dedicated workflow;
- prevent unrelated line-ending churn;
- update `STATUS.md`.

## Outside source-control scope

Do not fabricate credential rotation. Report exactly which credentials an owner must rotate outside the repository.

## Out of scope

- RLS changes;
- schema changes;
- product feature changes;
- payment implementation;
- broad dependency upgrades;
- UI refactoring.

## Required investigation before editing

Report:

- sensitive files present or tracked;
- archive workflow currently used;
- Git history/test state;
- CI workflows;
- lockfile evidence;
- expected files to change;
- risks.

## Required verification

- show that generated archives exclude sensitive/local files;
- run restored tests that can execute locally;
- run typecheck, lint, format check, message check, and build when practical;
- run the configured secret scanner against the tree/history according to the selected tool;
- inspect the final diff for accidental secrets and unrelated churn.

Do not start profile or RLS work.
