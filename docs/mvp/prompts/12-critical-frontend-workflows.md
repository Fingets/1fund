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

Complete the critical reservation-MVP frontend workflows without expanding into deferred finance functionality.

This prompt may be split into three separate PRs: founder, supporter, and administrator. Prefer splitting when shared-file overlap is manageable.

## Founder scope

- dashboard shows campaign state and next action;
- create/edit/preview/submit campaign;
- moderation feedback and resubmission;
- KYC state;
- reservation-interest summary;
- campaign updates;
- remove payout/revenue/payment semantics.

## Supporter scope

- browse/open active campaigns;
- choose reward/custom intended amount;
- review terms;
- create/update/cancel reservation;
- reservation history/detail;
- profile and essential notifications;
- remove payment-card/refund/captured-transaction semantics.

## Admin scope

- campaign moderation queue/detail;
- reasoned approve/reject/request-changes operations;
- KYC queue/detail;
- user suspension/reactivation;
- reservation overview;
- audit log;
- announcements;
- remove live payouts/refunds/transaction operations.

## Cross-cutting requirements

- preserve existing design system and feature-folder conventions;
- handle loading, empty, validation, permission, network, and server errors;
- keep EN/UZ/RU catalogs in parity;
- provide responsive desktop/mobile behavior;
- no dead buttons or placeholder financial cards;
- update E2E tests.

## Out of scope

- visual redesign unrelated to flow completion;
- advanced analytics;
- payment enablement;
- broad client-to-server refactor beyond the flow needs.

Before editing, identify exact routes/components/hooks/services per role and propose a split that prevents agents from editing the same shared files concurrently.
