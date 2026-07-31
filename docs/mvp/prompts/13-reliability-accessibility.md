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

Standardize errors, validation, upload safety, URL handling, and accessibility across critical MVP workflows.

## In scope

- audit ignored Supabase errors and false empty states;
- introduce a minimal shared error taxonomy/mapping;
- report unexpected failures to existing monitoring without sensitive data;
- standardize critical form validation and duplicate-submit prevention;
- centralize safe URL protocol/host validation;
- validate upload type, size, ownership, and path;
- connect labels, help text, and errors programmatically;
- implement accessible dialog/focus behavior;
- ensure keyboard operation and non-color status indicators;
- respect reduced motion;
- add focused unit/component/E2E tests.

## Required prioritization

Do not attempt to refactor every component. Start with:

1. registration/login/reset;
2. campaign editor and submission;
3. reservation creation/update/cancel;
4. admin moderation and KYC;
5. shared form primitives used by those flows.

## Out of scope

- full design-system rewrite;
- converting every Client Component;
- unrelated performance optimization;
- payment work.

## Required tests

- error versus empty state;
- accessible label/error association;
- focus moves to error summary/dialog as designed;
- duplicate submit is prevented;
- unsafe URL protocols fail;
- invalid upload fails;
- sensitive KYC content is not sent to telemetry.
