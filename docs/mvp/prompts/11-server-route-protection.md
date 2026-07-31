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

Move role and account-status checks for founder, supporter, and admin routes to server-side boundaries while preserving database authorization.

## In scope

- audit proxy/middleware, role layouts, shells, auth service, and Supabase clients;
- create server helpers for authenticated, active, founder, supporter, and admin access;
- protect role layouts before protected UI renders;
- preserve session refresh;
- add suspended-account route/experience;
- verify admin host and MFA behavior;
- ensure service-role code cannot enter browser bundles;
- add redirect and rendering tests;
- remove redundant client checks only when safe.

## Out of scope

- changing RLS as a substitute for this work;
- redesigning all navigation;
- payment work;
- unrelated server-component conversion.

## Required tests

- unauthenticated redirect;
- wrong-role redirect;
- suspended-account behavior;
- correct role renders;
- admin MFA/host behavior remains correct;
- protected content does not flash;
- browser bundle has no service-role utility/secret.
