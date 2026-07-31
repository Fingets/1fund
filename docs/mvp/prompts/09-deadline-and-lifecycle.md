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

Normalize campaign deadlines and replace unsafe generic lifecycle mutations with explicit validated transitions.

## In scope

- audit deadline column usage, timezone conversions, display, filters, RPCs, and jobs;
- implement the accepted `Asia/Tashkent` business-date rule;
- migrate existing data with an explicit reviewed assumption;
- create one canonical database open-campaign predicate/helper;
- enforce it in reservations and every remaining open-campaign write path;
- define explicit campaign transition RPCs;
- prevent founder self-approval;
- protect economic terms after submission;
- require re-review for material changes;
- audit transitions;
- update services, types, tests, and copy.

## Required decisions before editing

- exact mapping of existing timestamps to local dates;
- allowed transition matrix;
- fields considered material economic terms;
- minor edits allowed after submission, if any;
- behavior for existing active campaigns already past deadline.

Record accepted decisions in `DECISIONS.md`.

## Required tests

- boundary before/during/after local deadline;
- expired campaign rejects reservation;
- invalid transition fails;
- founder self-approval fails;
- admin allowed transition succeeds;
- protected economic-field update fails in submitted/active states;
- return-to-draft/resubmit behavior works;
- audit event is written.
