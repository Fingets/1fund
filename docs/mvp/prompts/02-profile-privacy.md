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

Restrict public access to profile data and introduce a safe public profile projection.

## In scope

- audit `profiles` columns, grants, policies, views, RPCs, joins, and frontend queries;
- remove anonymous access to the full base profile row;
- preserve owner access to appropriate complete profile data;
- preserve database-authorized admin access;
- create `public_profiles` or an equivalent allowlisted projection;
- migrate public consumers to that projection;
- add a new corrective migration;
- regenerate database types if required;
- add database integration tests;
- update `STATUS.md` and `DECISIONS.md` when needed.

## Required privacy decision

Before implementation, list every proposed public field and justify why it must be public. Default to private.

## Out of scope

- campaign visibility policies;
- founder/supporter role enforcement unrelated to profile access;
- UI redesign;
- payment work;
- unrelated profile schema additions.

## Required tests

- anonymous cannot read private profile fields;
- anonymous can read only approved public fields;
- owner can read complete allowed profile data;
- another normal user cannot read private data;
- user cannot update privileged columns;
- suspended-user behavior is explicit;
- admin access succeeds through the intended boundary;
- dependent public campaign/founder pages still work.

Inspect grants as well as RLS. Do not solve this only by changing frontend selects.
