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

Harden Supabase Storage policies and upload validation for active MVP buckets.

## In scope

- inventory every storage bucket and active upload/read/delete path;
- classify each bucket as public or private;
- enforce authenticated ownership, role, and active-account status;
- validate object path conventions;
- preserve private KYC access;
- ensure campaign media visibility does not expose private draft content;
- add MIME type, extension, and size validation at appropriate layers;
- prevent users from overwriting/deleting another user's object;
- add corrective migration and integration tests;
- update upload services and types where required.

## Required design before editing

Provide a matrix of buckets, paths, readers, writers, deleters, public/private state, and campaign-state dependency.

## Out of scope

- media redesign;
- image processing pipeline unless required for a security invariant;
- payment documents;
- unrelated campaign lifecycle work.

## Required tests

- owner upload succeeds in allowed path;
- wrong owner fails;
- wrong role fails;
- suspended user fails;
- anonymous KYC access fails;
- intended reviewer access succeeds;
- public campaign media behavior matches parent visibility;
- invalid path/type/size fails.
