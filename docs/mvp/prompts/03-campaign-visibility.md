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

Restrict campaign and campaign-child visibility according to campaign lifecycle, ownership, and admin access.

## In scope

- audit campaign statuses and all public/private consumers;
- replace unconditional public campaign reads with explicit public-state logic;
- preserve owner access to owned private campaigns;
- preserve database-authorized admin access;
- apply parent visibility to reward tiers, milestones, team members, updates, media, videos, and other campaign child records;
- review relevant views for security behavior;
- add a new corrective migration;
- update queries/types/tests/documentation.

## Required design output before editing

Provide a visibility matrix for:

- anonymous;
- active supporter;
- campaign owner;
- non-owner founder;
- suspended user;
- admin;

against each campaign state.

## Out of scope

- campaign write-role enforcement unless required to avoid an introduced inconsistency;
- transactional campaign create/edit;
- deadline migration;
- UI redesign;
- payment implementation.

## Required tests

- anonymous draft/submitted/private-state reads fail;
- anonymous active/public-state reads succeed;
- owner reads own private campaign;
- non-owner cannot read it;
- admin reads all;
- every child table follows the parent visibility rule;
- public catalogue and campaign detail remain functional.
