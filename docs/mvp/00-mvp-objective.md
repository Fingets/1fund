# 1Fund Reservation MVP Objective

Historical roadmap: the owner’s September 24 payment decision and September 25
identity-verification pause supersede the no-payment and required-KYC portions
below. See [DECISIONS.md](DECISIONS.md) and [STATUS.md](STATUS.md).

## 1. Purpose

The objective is to release a secure and operable crowdfunding marketplace MVP that validates campaign supply and supporter demand without collecting real money.

The platform must prove that:

1. credible founders can create structured campaigns;
2. administrators can moderate campaigns safely and consistently;
3. supporters can discover approved campaigns and register genuine funding intent;
4. founders can understand the level and composition of supporter interest;
5. the platform team can operate the system without data leaks, authorization bypasses, or manual database repair.

## 2. MVP product statement

1Fund is a moderated, reward-oriented crowdfunding discovery and reservation platform for Uzbekistan.

During the MVP:

- founders publish campaigns only after administrative review;
- supporters reserve interest in a campaign or reward;
- no card is charged;
- no payment is captured;
- no refund is required because no money is collected;
- no payout is owed to a founder;
- all displayed totals represent intended or reserved interest, not collected funds.

## 3. Primary actors

### Founder

A founder creates and maintains a campaign, completes required identity verification, responds to moderation feedback, publishes campaign updates, and reviews supporter interest.

### Supporter

A supporter browses public campaigns, selects a reward or custom intended amount, creates a reservation, and can later update or cancel that reservation.

### Administrator

An administrator reviews campaigns and KYC submissions, manages user status, monitors reservations, records decisions, and performs operational support actions.

### Anonymous visitor

An anonymous visitor can browse intentionally public campaign and founder information. Anonymous visitors must not access private profile data or unpublished campaign content.

## 4. Critical end-to-end journeys

### Founder journey

```text
Register
→ verify email
→ complete founder profile
→ complete required KYC
→ create campaign draft
→ preview campaign
→ submit campaign
→ receive approval or requested changes
→ publish approved campaign
→ view reservation interest
→ publish campaign updates
```

### Administrator journey

```text
Sign in
→ satisfy MFA/AAL2 requirements
→ open moderation queue
→ inspect campaign and founder verification
→ approve, reject, or request changes
→ record reason and audit event
→ monitor campaign and reservation activity
```

### Supporter journey

```text
Register or browse anonymously
→ open an active campaign
→ select reward or custom amount
→ review reservation terms
→ confirm reservation
→ view reservation history
→ update or cancel reservation
```

## 5. Product principles

1. **Trust before growth.** Private data protection and authorization correctness take priority over feature count.
2. **Database-enforced rules.** The system must reject unauthorized direct Supabase API calls even when frontend checks are bypassed.
3. **No misleading money semantics.** Reservations must never appear to be completed payments.
4. **Moderated publication.** A founder cannot self-approve or directly publish a campaign.
5. **Historically meaningful records.** A reservation preserves the terms presented when it was created.
6. **Operational traceability.** Sensitive administrator actions and lifecycle transitions are auditable.
7. **Narrow MVP.** Features that do not validate campaign supply, supporter demand, or safe operations are deferred.

## 6. Non-goals

The MVP does not attempt to provide:

- payment collection;
- refunds;
- payouts;
- financial settlement;
- card storage;
- automatic reward fulfilment;
- referral balances;
- sophisticated financial analytics;
- multi-provider payment routing;
- automated legal or compliance decisions;
- unrestricted public campaign publishing.

## 7. Domain vocabulary

Use these terms consistently:

| Preferred term        | Meaning                                               |
| --------------------- | ----------------------------------------------------- |
| Reservation           | A supporter's expression of intended funding interest |
| Intended amount       | Amount a supporter may contribute later               |
| Reserved interest     | Aggregate of active reservation amounts               |
| Active campaign       | Administratively approved and currently open campaign |
| Submitted campaign    | Campaign awaiting moderation                          |
| Draft campaign        | Founder-editable, unpublished campaign                |
| Cancelled reservation | Historical reservation withdrawn by its owner         |
| Collected funds       | Not available in the MVP                              |

Avoid these terms for reservation data:

- paid;
- captured;
- charged;
- refunded;
- payout available;
- transaction completed;
- revenue collected.

## 8. MVP success criteria

The MVP is successful when:

- founders can complete and submit campaigns without engineering intervention;
- administrators can process campaign and KYC queues safely;
- supporters understand the reservation model and complete reservations;
- no private-data exposure is detected;
- no role or ownership bypass is detected;
- technical failure rates are low enough for a controlled public rollout;
- the team has evidence that some campaigns attract meaningful supporter interest.

Suggested initial pilot measures:

- at least 70% of invited founders complete a draft;
- at least 50% of completed drafts are submitted;
- at least 90% of submissions receive a moderation decision within two business days;
- at least 10% of campaign-detail viewers create a reservation;
- fewer than 5% of primary-flow attempts fail technically;
- zero confirmed private-data leaks;
- zero successful unauthorized role escalations.

These are starting targets, not immutable business commitments.

## 9. Definition of product completion

The reservation MVP is complete only when the security invariants, test gates, and launch checklist in this directory are satisfied. A visually complete screen is not evidence that its underlying workflow is safe or complete.
