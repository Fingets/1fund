# 1Fund MVP Architectural Decision Log

Use this file for decisions that affect architecture, security boundaries, domain semantics, migration strategy, or delivery scope.

## Decision template

```md
## ADR-XXX — Decision title

- Status: Proposed | Accepted | Superseded | Rejected
- Date: YYYY-MM-DD
- Owners: names or roles
- Related PR/migration: link or identifier

### Context

What problem or ambiguity required a decision?

### Decision

What was decided?

### Rationale

Why was this option selected?

### Consequences

What becomes easier, harder, required, or prohibited?

### Verification

How will we prove the decision is implemented correctly?
```

---

## ADR-001 — Launch a reservation MVP before real payments

- Status: Accepted
- Date: 2026-07-31
- Owners: Product and Engineering

### Context

The repository contains both a reservation model and dormant payment infrastructure. Public launch currently carries unresolved authorization and financial-integrity risks.

### Decision

The first MVP collects no money. Supporters create reservations representing intended funding interest. Payments, refunds, payouts, and settlement remain disabled at every layer.

### Rationale

This validates campaign supply and supporter demand without exposing users or the company to premature financial and operational risk.

### Consequences

- all money language must be removed from active MVP flows;
- legacy pledge and payment write paths must be inaccessible;
- real payments require a separate approved roadmap;
- founder metrics represent reserved interest, not revenue.

### Verification

Adversarial tests prove that direct pledge insertion, legacy pledge RPC execution, and payment initiation are unavailable.

---

## ADR-002 — PostgreSQL is the final authorization boundary

- Status: Accepted
- Date: 2026-07-31
- Owners: Engineering

### Context

Role-specific client shells currently improve navigation but do not prevent direct Supabase API calls.

### Decision

RLS, grants, triggers, and validated RPCs enforce role, ownership, account status, and lifecycle rules. Server layouts provide defense in depth and better UX only.

### Consequences

Every sensitive rule requires database implementation and database-level tests.

### Verification

Tests execute as anonymous, founder, supporter, suspended, owner, non-owner, and admin identities.

---

## ADR-003 — Public profiles use an allowlisted projection

- Status: Accepted
- Date: 2026-07-31
- Owners: Product and Engineering
- Related PR/migration: `codex/step-1-profile-privacy` / `0028_profile_privacy.sql`

### Context

The base profile table contains both public presentation data and private account/preferences data.

### Decision

The base `profiles` table is readable only by the authenticated row owner or a
database-authorized admin. An owner may read their row while suspended so the
authentication flow can detect the status, but suspended owners cannot update
it.

Anonymous/public consumers use `public_profiles`, containing exactly:

- `id`, as the campaign-owner join key;
- `name`, for founder attribution;
- `identity_verified`, for the existing trust badge.

Anonymous callers see only active founders attached to an `active`,
`successful`, or `ended` campaign. An active authenticated caller may also
resolve their own row for draft preview. Supporter names are not globally
public: campaign owners receive only related reservation supporter `id`/`name`
rows. The landing-page supporter total uses an aggregate-only function.

### Rationale

These are the only profile fields required by current public product behavior.
Keeping the projection and its row scope narrow prevents publication of contact
details, preferences, account state, investment data, and a supporter directory.

### Consequences

- New public profile fields require an explicit privacy review and a forward
  migration; application code must not fall back to the base table.
- Cross-user display data requires a public or relationship-scoped projection.
- Direct anonymous or ordinary cross-user reads of `profiles` are prohibited.

### Verification

Local PostgREST/Auth integration tests exercise anonymous, owner, other-user,
suspended, campaign-owner, and admin identities. They prove the base-table
denial, exact public field allowlist, relationship scope, update restrictions,
and intended campaign-founder behavior.

---

## ADR-004 — Campaign deadlines are local business dates

- Status: Accepted
- Date: 2026-07-31
- Owners: Product and Engineering

### Context

Saving a selected date as UTC midnight causes the campaign to close around 05:00 local time in Uzbekistan.

### Decision

The product deadline represents a calendar date in `Asia/Tashkent`, and the campaign remains open through that date. The database provides one canonical open-campaign check.

### Consequences

Timestamp conversion logic must not be duplicated in clients. Existing deadline data requires a reviewed migration.

### Verification

Boundary tests cover the start and end of the selected local date.

---

## ADR-005 — Complex campaign writes are transactional RPCs

- Status: Accepted
- Date: 2026-07-31
- Owners: Engineering

### Context

Campaign create/edit currently spans multiple client requests and can leave partial data.

### Decision

Campaign creation and complex editing execute in database transactions through versioned RPC contracts.

### Consequences

Frontend services submit validated payloads and handle explicit validation/conflict errors. Generated database types must remain current.

### Verification

Tests intentionally fail child inserts and prove full rollback.

---

## ADR-006 — Submitted economic terms are protected

- Status: Accepted
- Date: 2026-07-31
- Owners: Product, Operations, Engineering

### Context

Changing goal, deadline, currency, or reward economics after supporter interest exists alters the terms users relied on.

### Decision

Material economic fields are immutable after submission unless the campaign returns to draft and undergoes moderation again.

### Consequences

Minor content edits may be separately allowed and audited. Reservation records preserve term snapshots.

### Verification

Database tests reject direct material-field updates in submitted/active states.

---

## ADR-007 — Historical migrations remain immutable

- Status: Accepted
- Date: 2026-07-31
- Owners: Engineering

### Context

Editing old migrations makes deployed database history inconsistent and difficult to reproduce.

### Decision

All corrections use new additive migrations. Emergency rollback uses forward remediation unless an isolated undeployed migration can safely be replaced.

### Verification

Each PR identifies its new migration and migration-chain test result.

---

## ADR-008 — One bounded PR per roadmap task

- Status: Accepted
- Date: 2026-07-31
- Owners: Engineering

### Context

A single agent session implementing the entire roadmap would create an unreviewable and risky change set.

### Decision

Each implementation session has a bounded PR scope, explicit exclusions, required tests, and a final report. The next roadmap item starts in a fresh session after the dependency is merged.

### Consequences

Parallel investigation is encouraged. Parallel writes require isolated worktrees and non-overlapping ownership.

### Verification

`STATUS.md` identifies one current task and one next task.

---

## ADR-009 — Campaign visibility follows lifecycle, ownership, and relationship scope

- Status: Accepted
- Date: 2026-08-01
- Owners: Product and Engineering

### Context

The original campaign and campaign-child SELECT policies used `using (true)`.
Client status filters hid unpublished campaigns in normal screens but did not
prevent direct Data API reads. The aggregate function also enumerated every
campaign, and `reward_tiers.telegram_link` mixed a private backer invite into a
public content table.

### Decision

- `active`, `successful`, and `ended` campaigns are public. `draft`,
  `submitted`, and `cancelled` campaigns are private.
- An authenticated owner may read every lifecycle state of their own campaign,
  including while suspended; suspension continues to block writes. A
  database-authorized admin may read every state.
- Reward tiers, updates, milestones, team members, campaign media fields, and
  reservation-interest aggregates follow the same parent visibility rule.
- Telegram invites are excluded from base-table browser reads. Owners/admins
  use an owner-scoped projection; a supporter receives only the invite for an
  active reservation on a public campaign.
- A reservation owner may resolve a minimal, reservation-time campaign/reward
  display row for their own history after a campaign becomes private. The
  snapshot refreshes only on an explicit re-reservation; later private edits,
  cancellation, or source-tier deletion do not rewrite it. This exception does
  not expose the campaign body, updates, team, media, or aggregate.
- Campaigns with reservation history cannot be physically deleted; lifecycle
  cancellation is the durable takedown mechanism.
- Public landing, campaign detail, and sitemap responses are dynamically
  rendered so a takedown is reflected on the next request.

### Consequences

Campaign creation must tolerate a slug collision that RLS hides during an
optimistic uniqueness check. Public Storage object URLs already known to a
caller remain fetchable until the dedicated storage-hardening task changes the
bucket delivery model; database RLS prevents discovering those URLs from a
private campaign row. The Step 2 reservation snapshot is deliberately limited
to display fields; full term/version/deadline/currency snapshots remain in the
reservation-hardening roadmap task.

### Verification

Local Auth/PostgREST tests create every campaign state and exercise anonymous,
supporter, owner, non-owner founder, suspended owner/non-owner, and admin
identities. Tests cover every campaign child, nested detail reads, direct and
view-backed aggregates, write preservation, private tier fields, and the
reservation-owner display projection, including later private edits,
cancellation, re-reservation, source-tier deletion, and campaign-delete
rejection. Read-only linked-DEV assertions verify the public state set and
anonymous denials.
