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

Stabilize the reservation lifecycle as the core supporter transaction of the no-payment MVP.

## In scope

- define and implement versioned create/update/cancel reservation RPCs;
- enforce supporter role, active account, campaign state, deadline, non-self-reservation, reward ownership, amount rules, and duplicate policy;
- snapshot campaign and reward terms;
- define reservation states and transitions;
- preserve cancellation history;
- build or repair founder aggregate views using valid active reservations;
- migrate frontend callers and terminology;
- regenerate types;
- add database, unit, and E2E coverage.

## Required contract before editing

- create/update/cancel inputs and outputs;
- duplicate reservation policy;
- amount limits;
- snapshot fields;
- state transition matrix;
- founder-visible/private supporter fields;
- error taxonomy.

## Out of scope

- converting reservations into payments;
- collecting card details;
- refund/payout work;
- advanced financial analytics.

## Required tests

- valid supporter succeeds;
- founder/wrong role/suspended user fails;
- owner campaign self-reservation fails;
- inactive/expired campaign fails;
- foreign reward ID fails;
- amount below minimum fails;
- duplicate policy works;
- only owner updates/cancels;
- snapshot remains unchanged after campaign edits;
- aggregate excludes cancelled/invalid records;
- UI clearly states no payment is collected.
