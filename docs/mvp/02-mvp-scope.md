# 1Fund Reservation MVP Scope

Historical roadmap: the owner’s September 24 payment decision and September 25
identity-verification pause supersede the no-payment and required-KYC portions
below. KYC UI/intake/review is hidden and closed until a new decision; campaign
moderation and checkout work without it. See [DECISIONS.md](DECISIONS.md).

## 1. Scope rule

The MVP includes only functionality required to validate founder campaign creation, administrative moderation, supporter interest, and safe platform operation.

A feature is included only when it materially supports one of those outcomes. Any feature that introduces real-money, settlement, fulfilment, or unnecessary operational complexity is deferred.

## 2. Included public functionality

### Marketing and legal

- landing page;
- campaign catalogue;
- campaign detail page;
- public founder/company presentation;
- privacy policy;
- terms and conditions;
- code of conduct;
- contact/support information;
- Uzbek, Russian, and English critical copy.

### Discovery

- approved campaign listing;
- category filtering;
- search where already available and reliable;
- campaign status presentation;
- reward display;
- campaign updates;
- clearly labelled reservation-interest totals.

### Authentication

- registration;
- email confirmation;
- login;
- logout;
- forgot-password flow;
- password reset;
- suspended-account handling;
- administrator MFA/AAL2 where configured.

## 3. Included founder functionality

- founder registration and role assignment;
- complete profile management for owner-visible fields;
- manual KYC submission;
- campaign draft creation;
- campaign editing within allowed lifecycle rules;
- reward-tier management;
- milestone management;
- team-member management;
- media upload;
- campaign preview;
- campaign submission;
- moderation feedback;
- resubmission after requested changes;
- campaign status display;
- reservation count and intended-amount aggregates;
- reward popularity;
- campaign updates;
- export of reservation interest where privacy rules permit.

## 4. Included supporter functionality

- supporter registration;
- supporter profile management;
- campaign discovery;
- campaign detail viewing;
- reward selection;
- custom intended amount where allowed;
- reservation review;
- reservation creation;
- reservation update;
- reservation cancellation;
- reservation history;
- essential lifecycle notifications;
- optional manual KYC where required by product policy.

## 5. Included administrator functionality

- MFA-protected access;
- dashboard with operational priorities;
- campaign moderation queue;
- campaign moderation detail;
- approve, reject, request changes, cancel, and reactivate only through controlled transitions;
- KYC review queue;
- KYC approve/reject workflow;
- user search;
- user suspension and reactivation;
- reservation overview;
- audit-log access;
- basic announcements;
- basic platform settings that are safe for the reservation MVP.

## 6. Included platform and engineering functionality

- PostgreSQL/RLS authorization enforcement;
- transactional campaign writes;
- campaign lifecycle transition RPCs;
- campaign deadline enforcement;
- reservation snapshots;
- structured error handling;
- accessibility for critical workflows;
- database integration tests;
- unit tests;
- end-to-end tests;
- CI gates;
- staging and production separation;
- error monitoring;
- backups and restore verification;
- operational runbooks;
- secret scanning.

## 7. Deferred functionality

The following must remain hidden and technically inaccessible during the reservation MVP:

### Payments and finance

- Xazna checkout initiation;
- card entry forms;
- stored payment methods;
- direct pledge creation;
- payment capture;
- payment authorization;
- payment receipts;
- refunds;
- chargebacks;
- platform-fee collection;
- founder payouts;
- payout schedules;
- bank-account management;
- financial reconciliation;
- transaction exports presented as collected money;
- referral credit and balances.

### Advanced product features

- automatic reward fulfilment;
- shipping and logistics orchestration;
- multi-provider payment abstraction;
- automated settlement;
- advanced financial forecasting;
- complex investor-style analytics;
- public direct messaging;
- automated identity-provider integration when manual KYC is sufficient;
- experimental growth loops that complicate privacy or accounting.

## 8. Disabled means disabled at every layer

A deferred feature must be disabled through all applicable controls:

1. navigation entry removed or hidden;
2. page access blocked;
3. browser action unavailable;
4. route handler unavailable or guarded;
5. RPC execution revoked;
6. direct table writes revoked;
7. background jobs disabled;
8. public copy removed or changed to future tense;
9. tests prove that direct API access fails.

A build-time UI flag is not a security boundary.

## 9. Role-specific MVP navigation

### Founder navigation

Recommended visible items:

- Dashboard
- Campaigns
- Create campaign
- Reservations / Interest
- Campaign updates
- KYC / Verification
- Profile
- Notifications

Remove or defer:

- payouts;
- collected revenue;
- transaction reconciliation;
- bank accounts;
- financial settlement.

### Supporter navigation

Recommended visible items:

- Discover campaigns
- My reservations
- Notifications
- Profile
- Verification where required

Remove or defer:

- payment cards;
- refund history;
- captured transactions;
- payment receipts.

### Administrator navigation

Recommended visible items:

- Dashboard
- Campaign moderation
- KYC review
- Users
- Reservations
- Announcements
- Audit log
- Safe settings

Remove or defer:

- payouts;
- refunds;
- live transaction management;
- payment reconciliation;
- settlement operations.

## 10. Scope-change process

During the MVP program, a new feature may enter scope only when all of the following are documented:

- the problem it solves;
- the MVP hypothesis it supports;
- why existing functionality is insufficient;
- security and privacy implications;
- database and operational implications;
- tests required;
- schedule impact;
- what will be removed or delayed to preserve delivery capacity.

Record accepted scope changes in `DECISIONS.md` and update this document and `STATUS.md`.

## 11. Explicit payment-phase boundary

Payment work begins only after:

- reservation MVP stability is demonstrated;
- demand is validated;
- payment-provider contracts are complete;
- legal and compliance review is complete;
- refund and payout policies are defined;
- an immutable financial ledger design is approved;
- reconciliation ownership and operations are assigned;
- the payment implementation receives its own roadmap and launch gates.
