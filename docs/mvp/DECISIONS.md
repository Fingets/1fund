# 1Fund MVP Architectural Decision Log

Use this file for decisions that affect architecture, security boundaries, domain semantics, migration strategy, or delivery scope.

### Manual founder KYC on the current Neon backend — 25 September 2026

The owner asked to finish founder, supporter and admin verification and confirmed
that the current Vercel/Neon backend should be used. Do not reintroduce Supabase.
Use manual founder ID review with versioned consent, legal/company details and a
fixed set of attested private documents. Supporters confirm email only.

An MFA-authenticated administrator must record document validity, name match and
a live identity match (video call or in person), plus company authority when
applicable. Approval establishes identity only; campaign review remains separate.
Rejection requires actionable feedback and a new evidence submission. Repeated or
stale reviews fail; old profile-wide approve/no-argument submit paths are retired.
Revocation removes the badge and blocks new campaign approvals while preserving
the original review; existing campaigns require separate moderation.

The owner has no approved retention/storage policy. Do not invent a period or
enable automatic deletion. The optional report requires explicit proposed periods
and is read-only. Real document collection requires an approved policy and private
Uzbekistan storage. See docs/KYC-OPERATIONS.md. No live deployment is implied by
this implementation decision.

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

Pending PR 1D / Step 4. Required adversarial tests must prove that direct pledge
insertion, legacy pledge RPC execution, and payment initiation are unavailable.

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

Pending the deadline/lifecycle roadmap task. Boundary tests must cover the start
and end of the selected local date.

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

Pending the transactional campaign create/update roadmap tasks. Tests must
intentionally fail child inserts and prove full rollback.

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

Pending the lifecycle and reservation-hardening roadmap tasks. Database tests
must reject direct material-field updates in submitted/active states and prove
the required reservation-term snapshots.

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

---

## ADR-010 — Protected writes require active role and ownership at the database boundary

- Status: Accepted
- Date: 2026-08-01
- Owners: Product, Operations, and Engineering

### Context

Several write policies treated any authenticated active account as eligible or
checked only row ownership. A supporter could therefore self-own campaign data,
a founder could enter supporter reservation paths, and suspension/admin-factor
rules varied by table or RPC. Client role checks could not close direct Data API
or RPC access.

### Decision

- `is_active_user()` means a profile whose status is `active`.
  `is_founder()` and `is_supporter()` include that status requirement;
  `owns_campaign(id)` answers only the ownership relation and is combined with
  the appropriate role helper at mutation boundaries.
- Campaigns, reward tiers, updates, milestones, team members, and campaign media
  fields may be mutated only by the active founder who owns the parent campaign.
- Reservation creation/cancellation is available only to an active supporter
  acting on their own reservation. Founders and admins cannot use that path.
- KYC document metadata, private object uploads, and submission are available to
  the active founder/supporter owner. Manual review stays behind the admin RPC.
- `is_admin()` requires an active admin. If the account has a verified MFA
  factor, the current JWT must be AAL2; an admin with no verified factor remains
  eligible for first-login enrollment compatibility. Suspension always denies.
  Activating a campaign additionally requires an active founder owner whose
  identity is verified.
- A notification recipient may change only `read`, and only while active.
- Campaign image/video object mutations require an active founder and their own
  UID folder. Avatar mutations require an active user and their own UID folder.
  Existing public reads remain until the dedicated Storage delivery redesign.
- Signup metadata is role-whitelisted, and self-service profile updates cannot
  change role, status, or identity verification. `service_role` remains the
  explicit trusted operations boundary.
- Rollout aborts if existing campaigns have a non-founder owner or reservations
  have a non-supporter owner. The migration does not guess how to rewrite
  security-relevant legacy ownership.
- Published testimonials remain anonymously readable; curation is available
  only to an authorized admin, with service-role access for trusted operations.

### Consequences

Role and suspension checks are enforced even when callers bypass the UI. Storage
authorization in this step governs mutation identity, not known public URLs or
object-to-campaign linkage. Legacy pledge/payment paths, campaign lifecycle and
economic-term immutability, transactional campaign writes, and complete
reservation snapshots remain separate roadmap tasks.

### Verification

A clean local `0001`–`0031` reset runs Auth/PostgREST/Storage tests across active
and suspended founders/supporters, non-owners, forged and valid admins, public
testimonial readers, KYC, notifications, and real TOTP AAL1/AAL2 sessions.
Read-only DEV checks verify the role matrix, ownership and cross-owner results,
ordinary-user admin denial, anonymous helper denial, rollout data preflight, and
linked schema lint. Independent SQL, compatibility, and test reviews found no
remaining reachable write bypass within the Step 3 role/status/ownership scope;
legacy finance was explicitly excluded and remains Step 4 work.

---

## ADR-011 — Legacy pledge and Xazna-invoice writes are revoked, not redesigned

- Status: Accepted
- Date: 2026-08-02
- Owners: Engineering
- Related PR/migration: `codex/step-4-disable-legacy-finance` / `0032_disable_legacy_finance.sql`

### Context

`create_pledge` (0002/0007/0015) and the ordinary-client `pledges_insert` policy
(0001, tightened in 0015) remained callable by any active authenticated user.
`create_xazna_invoice` (0026) was reachable by any active authenticated user
without the `is_supporter()` check `create_reservation` gained in 0031 — a gap
`STATUS.md` already flagged as a Step 4 blocker. `PAYMENTS_ENABLED` only gates
the UI and the `createXaznaCheckout` server action; neither RPC nor the base
`pledges` table read that flag, so a direct Data API/RPC call bypassed the
frontend gate entirely and could fabricate `authorized`/`captured` pledge rows
with a browser-chosen amount and status (PAY-001..PAY-004).

### Decision

Revoke, do not redesign: drop `pledges_insert` (no replacement — RLS defaults
to deny), revoke table-level `insert/update/delete` on `pledges` from
`authenticated`/`anon`, and revoke `execute` on `create_pledge` and
`create_xazna_invoice` from every ordinary-client role. `xazna_apply_payment`
was already service-role-only (0026) and is unchanged. Admin-only settlement/
payout/refund RPCs (`admin_settle_campaign` and siblings) stay `is_admin()`-
gated and out of scope — they are a separate, already-authorized surface, not
this migration's problem. The dead client call site (`services/pledge-
service.ts`, which called `create_pledge` from the browser and had zero
importers) is deleted rather than left to fail at runtime.

### Rationale

The reservation MVP promises no pledge, payment, or transaction record can
exist before the payment-phase program (ADR-001) begins. A frontend flag is
explicitly insufficient per `02-mvp-scope.md` §8 ("a build-time UI flag is not
a security boundary") — the same invariant this decision closes at the grant
level. Revoking is reversible by a future migration once `create_xazna_invoice`
gains a proper role/eligibility check and a payment-phase program is approved;
redesigning the functions now would be scope creep into work `02-mvp-scope.md`
§11 explicitly defers.

### Consequences

No ordinary-client path can create a `pledges`, `transactions`, or
`xazna_invoices` row going forward. `campaign_stats` (pledge-derived) and
`campaign_interest_stats` (reservation-derived, the MVP's actual "raised"
number) are both unaffected by this change and remain structurally incapable
of legacy-pledge inflation, since neither the reservation aggregate function
nor any public surface reads pledges. Re-enabling real payments requires a new
migration to re-grant and re-check these RPCs under the future payment-phase
program, not a `PAYMENTS_ENABLED` flip.

### Verification

`tests/database/legacy-finance-shutdown.test.ts` (exploit-first: 5 of 7 cases
failed against the pre-fix schema, then failed again against two of the new
suite's own wrong assertions once the fix landed, both traced to a local-only
Docker fixture-grant gap and a wrong test expectation — both corrected, not the
migration) proves direct pledge insert, `create_pledge`, and
`create_xazna_invoice` are all rejected for signed-in founders/supporters;
`xazna_apply_payment` stays unreachable; direct status/`txn_ref` manipulation
on an existing pledge is rejected; `campaign_interest_stats` is unchanged by a
service-inserted pledge; and the reservation create/cancel flow still works
end to end. `tests/unit/xazna-checkout-gate.test.ts` proves the
`createXaznaCheckout` server action returns a safe `unavailable` result with no
checkout URL while `PAYMENTS_ENABLED` is off. A live read-only/negative-write
check against linked DEV (anon and a real seeded supporter session) confirmed
`permission denied` for `create_pledge` (anon and authenticated),
`create_xazna_invoice`, direct pledge insert, and `xazna_apply_payment`.

---

## ADR-012 — Storage hardening closes path validation, not bucket privacy model

- Status: Accepted
- Date: 2026-08-02
- Owners: Engineering
- Related PR/migration: `codex/step-5-storage-hardening` / `0033_storage_hardening.sql`

### Context

Bucket inventory audited for this PR:

| Bucket            | Public | Writer                               | Path convention                     |
| ----------------- | ------ | ------------------------------------ | ----------------------------------- |
| `campaign-images` | yes    | active founder, own folder           | `<uid>/<ts>-<uuid>.<ext>`           |
| `campaign-videos` | yes    | active founder, own folder           | `<uid>/<ts>-<uuid>.<ext>`           |
| `avatars`         | yes    | any active user, own folder          | `<uid>/<ts>-<uuid>.<ext>`           |
| `kyc-documents`   | no     | active founder/supporter, own folder | `<uid>/<ts>-<type>-<original name>` |

0031 already closed role/active-status enforcement on every write across all
four buckets (`is_founder()` for campaign media, `is_active_user()` for
avatars, `is_founder()-or-is_supporter()` for KYC) and folder-based ownership
was already enforced since 0012/0016/0021/0024. Auditing against
`04-security-invariants.md`'s STORAGE-\* invariants found the remaining gap
narrow: `allowed_mime_types`/`file_size_limit` at the bucket level validate
the _declared_ `Content-Type` header, not the object's file extension, and no
policy tied the two together. A direct API call (bypassing the app's own
extension-from-MIME derivation) could declare an allowed Content-Type while
naming the object anything — including an extension a browser might treat
differently than the declared type suggests.

### Decision

Add an extension allowlist regex (`name ~* '\.(...)$'`) to the `insert`/
`update` `with check` clauses of the three **public** buckets only
(`campaign-images`, `campaign-videos`, `avatars`). `kyc-documents` is
deliberately excluded: it is private (no public URL, so no browser-rendering
risk from a mismatched name) and its path intentionally preserves the user's
original filename (`services/kyc-document-service.ts`), which legitimately
varies from the declared MIME type — forcing a pattern match there would
reject legitimate uploads for no security benefit.

Two things are explicitly _not_ attempted here, both raised repeatedly in
prior STATUS.md entries as "the Storage roadmap task" but excluded by name
from `06-storage-hardening.md`'s own scope ("media redesign"):

- **Object-to-campaign linkage.** No object is tied to a specific
  `campaign_id` in the database; a founder's own folder can accumulate
  objects unattached to any real campaign. This is a data-hygiene/quota
  concern, not an authorization bypass (STORAGE-\* invariants are about who
  can write where, not orphan cleanup), and closing it means a path-scheme or
  schema change, which is a redesign.
- **Private delivery for public buckets.** These three buckets are `public:
true` by product design (promo media, avatars) — a public-URL fetch bypasses
  Postgres RLS entirely. A URL a client captured while a campaign was public
  remains directly fetchable after takedown. This is mitigated, not solved:
  object names are `<uid>/<timestamp>-<uuid>.<ext>` (cryptographically random,
  confirmed non-enumerable), and no bucket grants anonymous `list`/`select`
  (confirmed: anonymous callers get an RLS-filtered empty result, not a
  directory listing), so the only way to obtain a URL is to have legitimately
  seen it while the parent campaign was public — discovery, not enumeration.
  STORAGE-006 ("does not reveal private draft content through _predictable_
  object URLs") is satisfied on that reading; full private delivery
  (signed URLs, bucket flipped private) is a delivery-model redesign.

### Rationale

The task's own exclusion list ("media redesign; image processing pipeline
unless required for a security invariant") makes object-to-campaign linkage
and private delivery out of bounds for this PR. Extension validation is
in-bounds ("validate object path conventions" is explicitly listed), costs
nothing for legitimate use (the app already derives the extension
deterministically from its accepted-MIME map), and closes a concrete
declared-type-vs-actual-name mismatch a direct API caller could otherwise
exploit.

### Consequences

No legitimate upload path changes behavior. A direct Data API call naming an
object with a non-allowlisted extension for `campaign-images`/`campaign-
videos`/`avatars` is rejected regardless of a spoofed Content-Type header.
Object-to-campaign linkage and private delivery remain open, tracked
limitations for a future, explicitly-scoped Storage delivery task — not
silently accepted; both are re-documented in `STATUS.md`.

### Verification

Exploit-first: temporarily reverting `0033`'s policy bodies and re-running
`tests/database/storage-hardening.test.ts` reproduces exactly one failure —
the extension-mismatch case — proving the migration is what closes it (every
other case in that file was already correctly enforced by 0012/0016/0021/0024/
0031 and is regression coverage, not new behavior). The full suite
(`tests/database/storage-hardening.test.ts`, 8 cases) proves: anonymous
listing is RLS-filtered to empty (not errored) on all four buckets; extension
mismatch, disallowed MIME type, and oversized upload are all rejected;
insert with no owner-folder segment is rejected; KYC document reads are
scoped to the owner and an admin reviewer, and denied to a non-owner peer and
an anonymous caller; discovery of a draft campaign's media is gated through
the (unchanged) campaign-visibility boundary while a directly-known public URL
remains fetchable (documented limitation, proven live rather than assumed);
and the owner upload/list/delete round trip still works. A live check against
linked DEV with a real seeded founder session confirmed the same
extension-mismatch rejection and anonymous-empty-list behavior, and that a
valid upload/delete round trip still succeeds.

---

## ADR-013 — Transactional campaign creation: contract, scope, and two deliberate non-additions

- Status: Accepted
- Date: 2026-08-02
- Owners: Engineering
- Related PR/migration: `codex/step-6-transactional-campaign-create` / `0034_transactional_campaign_create.sql`

### Context

`services/campaign-service.ts#createCampaign` (E2.3) inserted a campaign, then
separately inserted reward tiers, milestones, and team members as three more
client round trips, with a best-effort `DELETE` of the campaign row if any
child insert failed — not a transaction, just a client-side approximation of
one. A network drop or RLS surprise between calls could leave a campaign with
no reward tiers (which the product requires at least one of) or partial
children. Separately, no payload validation happened in the database at all;
only client-side wizard-step checks stood between a malformed payload and a
row.

### Contract (per `07-transactional-campaign-create.md`'s required gate)

- **Input**: `create_campaign_v1(payload jsonb)`, one argument. Top-level
  keys mirror `campaigns` columns in snake_case
  (`name`, `short_description`, `full_description`, `category`,
  `funding_goal`, `deadline` as `YYYY-MM-DD`, `video_url`, `image_urls`,
  `tags`, `risks`) plus three arrays: `reward_tiers`, `milestones`,
  `team_members`, each shaped like their respective table's client-settable
  columns.
- **Output**: `table (campaign_id uuid, slug text, status campaign_status)`.
  The TS wrapper narrows `status` to `"active" | "submitted"` at runtime
  (those are the only two values the function ever produces) rather than
  trusting the wider generated enum type.
- **Error taxonomy** (message prefix): `forbidden: …` (not authenticated / not
  an active founder), `validation: …` (a payload field failed a business
  rule — the whole payload is checked before any row is written), anything
  else is unexpected. `services/campaign-service.ts` throws a
  `CampaignValidationError` for the `validation:` case so
  `use-create-project-form.ts` can show a more specific toast
  (`createValidationFailed`) while every other failure keeps the existing
  generic `createFailed` toast — no other UI change.
- **Transaction contents**: role/payload validation (no writes) → status
  resolution via the existing `review_gate_enabled()` → collision-safe slug
  insert (retry loop with a random suffix on `unique_violation`, function-
  local, no separate preflight round trip) → bulk insert of reward tiers,
  milestones, team members via `jsonb_to_recordset` + `ROWS FROM (...) WITH
ORDINALITY` for stable `sort_order`. A PL/pgSQL function's writes are part
  of the calling statement's transaction, so any exception — validation or a
  raw constraint violation — undoes every write already made; the old
  best-effort `DELETE` rollback is structurally unnecessary and removed.
- **Ownership/role checks**: `auth.uid()` must be non-null and
  `is_founder()` (role = founder, status = active) must hold; `owner_id` is
  always `auth.uid()`, never client-supplied.
- **Compatibility plan**: `createCampaign`'s external TypeScript signature
  (`(formData, milestones) => Promise<{ slug, status }>`) is unchanged, so the
  create wizard's hook needed only two small edits: build a `payload` object
  instead of doing three separate inserts, and catch
  `CampaignValidationError` for a more specific toast. No visual redesign.

### Two deliberate non-additions

1. **Direct `campaigns_write` / `tiers_write` / `milestones_write` /
   `team_write` INSERT grants are left reachable.** They remain the write
   path for the still-direct-write edit flow (`updateCampaign`, explicitly
   out of scope) and reward-tier management elsewhere in the app. A founder
   inserting their own campaign row directly, bypassing this RPC, was already
   RLS-safe before this migration (owner_id = auth.uid(), role-checked since 0031) and remains so — just non-atomic and unvalidated by this function's
   business rules, exactly as before. Revoking those grants to force every
   write through the RPC is a separate, more invasive decision (it would also
   need to reconcile with the edit flow's continued direct writes) and is
   deferred to its own task rather than bundled here.
2. **No new audit table.** This repo's only audit trail
   (`admin_audit_log`) records ADMIN actions (OPS-001/OPS-002); campaign
   creation is a founder self-service action, not an admin one. The row's own
   `owner_id` + `created_at` is the traceability record. Introducing a
   founder-action audit table is schema scope creep beyond "one bounded PR."

### Consequences

No campaign can exist with zero reward tiers, an invalid deadline, or partial
children going forward through the app's create flow. Slug collisions are
resolved with full visibility (the SECURITY DEFINER function sees every
existing slug, including other owners' private draft campaigns that RLS would
hide from an ordinary client) — strictly better than the old client-side
preflight, which could only prove uniqueness against campaigns the caller was
already allowed to see. Re-scoping direct table grants, or building a
founder-action audit trail, remain open, undecided follow-ups if a future PR
finds a concrete need.

### Verification

`tests/database/transactional-campaign-create.test.ts` (7 cases): a valid
founder creation is verified end-to-end (campaign, reward tier, milestone, and
team member rows all correct; owner_id/created_at attribution checked); a
supporter and a suspended founder are both rejected with a `forbidden:`
message; an invalid milestone, an invalid reward tier, and an invalid team
member each roll back to zero campaigns with that name; the "≥1 tier" and
"only one most-popular tier" rules are enforced; and two different owners
creating campaigns with the identical name get distinct, non-colliding slugs.
Exploit-first: the first implementation used `jsonb_to_recordset(...) WITH
ORDINALITY AS t(cols)`, which is invalid Postgres syntax
("WITH ORDINALITY cannot be used with a column definition list") — caught
immediately by the local suite; fixed to `ROWS FROM (jsonb_to_recordset(...)
AS (cols)) WITH ORDINALITY AS t(names)`. Separately, temporarily disabling the
milestone-title check reproduced exactly the expected single test failure,
confirming that validation does real work (no table-level constraint would
have caught an empty title). `supabase db lint` flagged one real warning (an
implicit `text → campaign_status` assignment) — fixed with an explicit cast.
Final clean-stack suite: 6 files / 63 database tests. A live browser session
(a real seeded founder account, `founder2@example.com`, against linked DEV)
walked the actual create-campaign wizard end to end five times, confirming
the real RPC calls succeeded, reward tiers attached correctly, and the
collision-safe slug loop produced distinct suffixed slugs
(`browser-verify-campaign`, then `-65959141`, `-53d633c0`, `-b1c308e8`,
`-30f8faa5`) for five submissions sharing one name; all five were cleaned up
after verification.

---

## ADR-014 — Transactional campaign update: `updated_at` as the concurrency token, and closing the economic-term-lock gap

- Status: Accepted
- Date: 2026-08-02
- Owners: Engineering
- Related PR/migration: `codex/step-7-transactional-campaign-update` / `0035_transactional_campaign_update.sql`

### Context

`services/campaign-service.ts#updateCampaign` did a campaign `UPDATE`, then a
`team_members` `DELETE`+`INSERT`, then a `campaign_milestones` `DELETE`+
`INSERT` — four separate requests with no transaction and no concurrency
check. Two founders' tabs (or a slow request racing a fast one) could silently
overwrite each other with no error. Separately, the campaign `UPDATE` wrote
`funding_goal` and `deadline` unconditionally regardless of campaign status —
exactly the gap ADR-006 already decided should not exist ("Material economic
fields are immutable after submission"), but ADR-006's own Verification
section marked it "Pending the lifecycle and reservation-hardening roadmap
tasks." This PR's own required test ("submitted/active protected fields
follow the current approved policy") made implementing that already-accepted,
previously-unenforced policy squarely in scope here.

### Contract

- **Input**: `update_campaign_v1(payload jsonb)`. `campaign_id` (uuid) and
  `expected_updated_at` (the exact `updated_at` string last read from the
  API, echoed back unchanged — no `Date` round-trip, which would lose
  precision) are required; the rest mirrors `create_campaign_v1`'s campaign
  fields minus `reward_tiers` (untouched by this RPC, per the existing
  Rewards-tab-owns-tiers design), plus `milestones`/`team_members` arrays
  (milestones additionally carry an optional `completion` 0–100).
- **Output**: `table (campaign_id uuid, slug text, updated_at timestamptz)`.
  The returned `updated_at` is the new concurrency token for a subsequent
  save in the same session.
- **Concurrency mechanism**: reuses `campaigns.updated_at` (already
  trigger-maintained by `set_updated_at()`) rather than adding a new integer
  version column — one less schema change, and the token is already exactly
  what every read of the row already returns. The row is locked with
  `SELECT … FOR UPDATE` before comparing `expected_updated_at`, so two
  concurrent callers cannot both observe the same "current" value and both
  proceed — the second blocks until the first's transaction commits, then
  correctly sees the new `updated_at` and conflicts.
- **Economic-term lock**: `funding_goal`/`deadline` may change only while
  `status = 'draft'`. Outside draft, a _different_ submitted value is
  rejected outright (`validation: …`), not silently coerced back to the
  stored value — an explicit rejection surfaces a stale UI or a bypass
  attempt instead of masking it. An _unchanged_ value in the payload always
  succeeds (the UI now disables those two inputs once the campaign leaves
  draft, so the normal path never sends a changed value at all).
- **Error taxonomy**: `forbidden: …` (not authenticated / not an active
  founder / not the owner / campaign not found — the last two deliberately
  merged so a direct API probe can't distinguish "doesn't exist" from
  "exists but isn't yours"), `validation: …` (payload/business-rule
  failure, including the economic lock), `conflict: …` (stale
  `expected_updated_at`), anything else unexpected. `services/campaign-
service.ts` throws `CampaignValidationError`/`CampaignConflictError`
  (the latter new this PR) so `use-edit-project-form.ts` shows a distinct
  toast for each; every other failure keeps the existing generic toast.
- **Ownership/role/status checks**: `auth.uid()` non-null, `is_founder()`
  (role + active status), and row ownership checked together with the
  `FOR UPDATE` lock in one query — no separate existence probe.
- **Compatibility plan**: `updateCampaign`'s TypeScript signature changed
  (`(campaignId, expectedUpdatedAt, formData, milestones)` instead of
  `(slug, formData, milestones)`) since the new inputs didn't previously
  exist in the contract — unlike create, preserving the old signature
  wasn't possible. `EditProjectInitial` gained `id`, `updatedAt`, `status`;
  `use-edit-project-data.ts`'s `EDIT_SELECT` now reads `updated_at, status`
  alongside the existing columns. The edit page's UI changed only enough to
  support the new lock (disable two inputs + one helper line) and the new
  error categories (two new toast keys) — no broader redesign.

### Rationale

`updated_at` as the concurrency token avoids a schema change for a value the
API already returns on every read. Rejecting rather than silently dropping a
locked-field change is consistent with `INPUT-004`/`SQL-006` (errors specific
enough to distinguish validation/authorization/conflict, not swallowed).
Merging "not found" and "not yours" into one `forbidden:` message avoids
using this RPC as an existence oracle for campaign UUIDs.

### Consequences

A team wipe can no longer outlive a failed milestone insert (or vice versa) —
atomicity is inherent to the function's writes being part of the calling
transaction. Two simultaneous edits can no longer silently overwrite each
other; the loser gets an explicit, actionable conflict instead. Founders can
no longer change a campaign's funding goal or deadline once it leaves draft,
closing a previously-open P0-adjacent finding from the original static
review. Reward-tier editing, campaign lifecycle transitions, and deadline
`Asia/Tashkent` normalization (ADR-004) remain separate, later work.

### Verification

`tests/database/transactional-campaign-update.test.ts` (5 cases): an active
founder's draft edit succeeds end-to-end (campaign fields, milestone
`completion`, and team all verified) including changing the economic fields
while still draft; a non-owner, a supporter, and a suspended founder are all
rejected with `forbidden:` and the row is confirmed unchanged; an invalid
milestone rolls back the whole update (row confirmed byte-for-byte unchanged,
including `updated_at`); a stale `expected_updated_at` is rejected with
`conflict:` and the first (correct) edit's data is confirmed to survive; and
the economic lock rejects a changed `funding_goal` or `deadline` on a
`submitted` campaign while allowing a content-only edit that round-trips the
same stored values. Exploit-first, two real bugs caught before any of this
evidence was collected: (1) `returns table (campaign_id uuid, …)` auto-
declares `campaign_id` as a PL/pgSQL variable for the whole function body, so
the bare `where campaign_id = v_campaign_id` in the `team_members`/
`campaign_milestones` deletes was ambiguous between that variable and the
column — fixed by qualifying the column (`team_members.campaign_id`); (2) a
test fixture used a non-midnight-UTC deadline, so a "send back the same date"
edit didn't actually round-trip to the same `timestamptz` — fixed in the test
fixture, not the migration. Separately, temporarily removing the economic-
lock check reproduced exactly one failure (a changed `funding_goal` silently
succeeding), confirming the lock does real work. Applied to linked DEV
cleanly (`db lint`: no errors); types regenerated. A live browser session
against a real seeded founder account (`founder2@example.com`) opened the
edit page for their one real `ended`-status campaign, confirmed both economic
fields were rendered disabled with the correct stored values and the lock
note showed, changed only the short description, saved, and confirmed via a
service-role read that the description changed, `funding_goal`/`deadline`
were byte-for-byte unchanged, and `updated_at` advanced — then reverted the
description to its original value.

---

## ADR-015 — Deadline normalization to Asia/Tashkent and a canonical open-campaign predicate

- Status: Accepted
- Date: 2026-08-03
- Owners: Product and Engineering
- Related PR/migration: `codex/step-8-deadline-and-lifecycle` / `0036_deadline_and_lifecycle.sql`

### Context

ADR-004 (accepted 2026-07-31) decided campaign deadlines should represent a
calendar date in `Asia/Tashkent`, open through the end of that date, but was
never implemented: `create_campaign_v1`/`update_campaign_v1` stored
`${date}T00:00:00Z` — UTC midnight of the selected date, i.e. 05:00 local
time in Uzbekistan (UTC+5). Separately, no single database predicate decided
whether a campaign was "open" — `create_reservation` checked only
`status = 'active'`, with **no deadline check at all**, so a campaign past
its deadline (and no settlement job exists yet to close it) could still
accept new reservations indefinitely.

### Required decisions

1. **Timestamp mapping.** The founder-selected calendar date was always
   correct (it came straight off the date picker); only its conversion to a
   stored instant was wrong. New helper
   `campaign_deadline_from_date(p_date date)` maps a date to the start of
   the **next** day in `Asia/Tashkent` — the exclusive upper bound of "open
   through the selected date." `now() < deadline` is then the entire open
   check; no separate date-vs-now comparison logic is duplicated anywhere.
   Existing data: reinterpret the stored value's date component (extracted
   via `(deadline at time zone 'UTC')::date`, session-timezone-safe since
   every existing row was written at UTC midnight) and recompute through the
   same helper. No campaign's intended closing date changes — only the
   instant it maps to becomes correct. The migration's `WHERE` guard only
   touches rows still in the old UTC-midnight form, making it safe to
   re-run.
2. **Transition matrix.** Unchanged from 0017/0031: insert as draft/
   submitted (or active only while the review gate is off); direct-client
   UPDATE allows only draft→submitted (gate on) or draft→active (gate off);
   `admin_set_campaign_status` handles submitted→active/draft, active→
   cancelled, cancelled→active. Settlement (active→successful/ended via
   `admin_settle_campaign`) is payment-phase territory (ADR-001) and is not
   touched.
3. **Material economic terms.** Reaffirmed from ADR-006/Step 7:
   `funding_goal` and `deadline` only.
4. **Minor edits after submission.** Reaffirmed: every other field remains
   editable through `update_campaign_v1` in any status it reaches.
5. **Existing active-but-expired campaigns.** No forced status transition.
   No settlement/auto-close job exists yet (deferred, ADR-001); an
   expired-but-still-`active` row is now correctly rejected by every
   open-campaign write path, while its _display_ state (already computed
   client-side from status + deadline, never stored) is unaffected.

### Decision

Add `is_campaign_open(p_campaign_id uuid)` — `status = 'active' and
deadline > now()` — as the one canonical predicate, and use it in
`create_reservation` (previously missing the deadline check entirely) and
`create_xazna_invoice` (dormant since 0032, updated anyway so a future
payment-phase program inherits the check rather than reintroducing the gap
when it re-grants execute). `admin_settle_campaign`'s own deadline check
(`deadline >= now()` gates _eligibility to settle_, the opposite condition)
is intentionally left as its own inline check — it isn't "is this campaign
open," it's "has this campaign's window closed," a distinct question with a
distinct admin-only, payment-phase-scoped caller.

**No new founder-facing "submit for review"/"resubmit" RPC or UI was added.**
A repo-wide audit found zero existing app code performs a founder-initiated
`campaigns.status` transition today; the draft→submitted transition is
already legal for a direct authenticated client write
(`enforce_campaign_status_by_owner`, 0017/0031) under the existing
`campaigns_write` RLS policy — it's just never been wired to any UI. Building
that UI (a rejection-reason display + resubmit button) is a genuine new
frontend feature, not a database-hardening task, and is deferred. The
required test proving "return-to-draft/resubmit behavior works" therefore
exercises the existing database-level capability directly (admin sends back
→ founder edits in draft via `update_campaign_v1` → founder resubmits via a
direct table write → admin re-approves), which is the actual security
boundary this program verifies.

**No new audit-log entries for founder-initiated transitions.** Consistent
with ADR-013's precedent (founder self-service actions are traceable via the
row's own `owner_id`/`updated_at`, not `admin_audit_log`, which stays
admin-action-scoped by design). Admin-initiated transitions
(`admin_set_campaign_status`) were already audited before this PR and remain
so, unchanged.

### Rationale

Reusing one helper for the open-check keeps "is this campaign open" defined
in exactly one place instead of three independent `status = 'active'`
checks that could drift. Deferring the resubmit UI and founder-action audit
trail matches this program's established pattern (ADR-008: one bounded PR
per roadmap task) — a lifecycle/deadline _hardening_ PR should not also ship
a net-new founder workflow feature.

### Consequences

An expired-but-still-`active` campaign can no longer accept a reservation
(confirmed live against two real DEV campaigns that are naturally
expired-but-active as of this review). All 7 existing DEV campaign deadlines
were recomputed in place (each shifted exactly 19 hours later, same calendar
date, confirmed via a pre/post read). No frontend code needed to change: every
"days left"/"is this campaign ended" display already does generic date
arithmetic against whatever `deadline` value is stored, so the corrected
semantics propagate automatically. Multiple duplicated frontend "days left"
implementations (`utils/format.ts#daysLeftUntil`,
`use-projects-filter.ts#getDaysLeft`, ad-hoc checks in
`public-campaign-view.tsx`) remain unconsolidated — a known, deliberately
out-of-scope limitation (this task specifies a **database** predicate/helper,
not a frontend one).

### Verification

`tests/database/deadline-and-lifecycle.test.ts` (8 cases): the exact
Asia/Tashkent conversion is verified against a hand-computed expected UTC
instant; `is_campaign_open` is proven true one second before and false one
second after a deadline; an expired-but-active campaign rejects a reservation
while one open until tomorrow still accepts one; an illegal admin transition
(`draft→active`) and a founder's self-approval attempt (direct
`submitted→active` write) both fail; a legal admin approval succeeds and
writes an `admin_audit_log` row; the economic-term lock still holds under the
new conversion; and the full return-to-draft → edit → resubmit → re-approve
cycle works end to end. Exploit-first: reconstructing `create_reservation`'s
body introduced three real transcription bugs, all caught before evidence
collection — a wrong snapshot column name
(`reward_tier_amount_snapshot` vs. the real
`reward_tier_amount_uzs_snapshot`, breaking every reservation call in 5 of
the 8 test files), two dropped `on conflict do update set` columns
(`reward_tier_description_snapshot`, `reward_tier_estimated_delivery_snapshot`,
plus the `updated_at = now()` bump), and a wrong `RETURNING` clause that
would have returned a phantom freshly-generated `reservation_ref` instead of
the row's actual (preserved-on-conflict) ref — all fixed by diffing character-
for-character against the original 0031 definition rather than trusting the
rewrite. Separately, temporarily removing the new `and c.deadline > now()`
check from `create_reservation` reproduced exactly one expected failure,
confirming it does real work. Two of Step 7's existing test fixtures
constructed deadlines with the old UTC-midnight convention, which no longer
round-trips under the new conversion — fixed in the test fixture (not the
migration) once identified. Final clean-stack suite: 8 files / 76 database
tests. Applied to linked DEV (schema lint clean on the first attempt); a
preflight read confirmed all 7 existing campaigns matched the old convention
exactly before the push, and a post-push read confirmed each shifted by
exactly 19 hours with no status changes. A live check against two real DEV
campaigns naturally expired-but-`active` as of this review
(`quantumsecure`, `greenmobility`) confirmed `is_campaign_open` returns
`false` and a real supporter session's `create_reservation` call is rejected
with "campaign is not open for reservations."

---

## ADR-016 — Reservation lifecycle stabilization: verified, not rebuilt

- Status: Accepted
- Date: 2026-08-03
- Owners: Product and Engineering
- Related PR/migration: `codex/step-9-reservation-hardening` (no new migration)

### Context

`10-reservation-hardening.md` asks for versioned create/update/cancel
reservation RPCs enforcing role, active account, campaign state, deadline,
non-self-reservation, reward ownership, amount rules, and a duplicate
policy; term snapshots; defined states/transitions; a founder aggregate
using only valid active reservations; and E2E coverage that the UI states no
payment is collected. A repo-wide audit (not the earlier static review) found
essentially all of this was already implemented and correct across 0021,
0022, 0030, 0031, and 0036 — `create_reservation` already checks supporter
role + active status, `is_campaign_open` (status + deadline, added in
Step 8), non-self-reservation, reward-tier-belongs-to-campaign, and a
tier-amount floor; the upsert on a partial unique index
`(campaign_id, supporter_id) WHERE status = 'active'` is the duplicate
policy; `capture_reservation_display_snapshot()` (0030) freezes campaign/
reward terms at reservation time, refreshed only on explicit re-reservation;
`cancel_reservation` verifies ownership via its own `WHERE` clause and soft-
cancels (preserves history); and `campaign_interest_stats` and every direct
founder-facing query already filter to `status = 'active'`.

### Required contract (as verified against the current schema, not redesigned)

- **create_reservation(p_campaign_id, p_intended_amount, p_reward_tier_id,
  p_note) → (reservation_ref, reservation_id, reward_tier_id)**. Acts as both
  create and update: a second call for the same (campaign, supporter) pair
  refreshes amount/tier/note/snapshot in place and returns the _same_
  `reservation_id`/`reservation_ref` — there is no separate "update" RPC
  because the upsert already is one.
- **cancel_reservation(p_reservation_id) → campaign_reservations row**.
  Owner-only (its `WHERE supporter_id = auth.uid()` _is_ the ownership
  check); soft-cancels (`status = 'cancelled'`, `cancelled_at` set), never
  deletes.
- **Duplicate policy**: exactly one `active` reservation per
  (campaign, supporter); re-reserving refreshes the existing row rather than
  creating a second one.
- **Amount limits**: `> 0` and `≤ 10,000,000,000` always; `≥` the selected
  tier's `amount_uzs` when a tier is chosen. No separate platform-wide
  minimum for a custom (no-tier) amount exists, and none was added — the
  product has never specified one, and inventing a number here would be a
  business decision outside this PR's scope, not a security gap.
- **Snapshot fields**: `campaign_slug/name/category/funding_goal_snapshot`
  and `reward_tier_id/name/description/estimated_delivery/amount_uzs
_snapshot`, captured by a `BEFORE INSERT` trigger and frozen except on an
  explicit re-reservation (0030) — unchanged, reaffirmed correct.
- **State transitions**: `active → cancelled` only. `expired`/`converted`
  (mentioned only in the roadmap doc, never implemented) remain deliberately
  unimplemented — no settlement/auto-close job exists yet for campaigns
  either (ADR-015), and a reservation-level expiry mechanism without a
  campaign-level one would be inconsistent, premature automation belonging
  to the same future payment-phase program (ADR-001).
- **Founder-visible/private supporter fields**: unchanged from ADR-003 —
  founders see reservation supporter `id`/`name` for their own campaigns
  only (a relationship-scoped projection, not a public directory); amounts
  are visible per-reservation to the owning founder and aggregated
  platform-wide via `campaign_interest_stats`.
- **Error taxonomy**: unchanged plain-message `raise exception` strings (no
  structured prefix convention here, unlike the newer `create_campaign_v1`/
  `update_campaign_v1` — this RPC predates that convention and was not
  retrofitted, since none of its call sites need to distinguish error
  categories beyond "show a generic failure toast").

### Decision

Do not rewrite any RPC. Instead: (1) fix one real, narrow copy defect — the
landing FAQ's "missed goal" answer claimed a reservation "simply lapses,"
which is false (no expiry mechanism exists); reworded to state plainly that
nothing happens automatically and the supporter can cancel any time; (2)
add `tests/database/reservation-hardening.test.ts`, a comprehensive
contract test covering every required scenario (several were previously
implemented-but-unverified: a reward tier from a different campaign, an
amount below a tier's floor, a data-anomaly self-reservation case, and the
aggregate correctly excluding a cancelled reservation); (3) add the program's
first reservation-related E2E coverage (`tests/e2e/smoke.spec.ts`): the
reservation-history page requires a session, and the FAQ states the
corrected no-payment/no-auto-lapse copy — both dummy-Supabase-env-safe per
the existing smoke-test constraints (no DB-backed content assertions).

### Rationale

ADR-008 (one bounded PR per roadmap task) argues against rewriting working,
already-audited code merely because a roadmap document describes the desired
end state in RPC-design language. The actual gap here was evidentiary (are
these invariants _proven_, not just present) and one copy defect, not a
missing capability. Building `expired`/`converted` reservation states before
any campaign-level settlement automation exists would be premature — a
half-finished lifecycle nobody can drive end to end.

### Consequences

Every required-test scenario in `10-reservation-hardening.md` now has direct,
passing database evidence, several for the first time. The FAQ no longer
makes a claim the system doesn't back up. Reservation-adjacent E2E coverage
exists for the first time (previously zero). `expired`/`converted` states,
platform-wide custom-amount minimums, and any RPC-level error-taxonomy
retrofit remain explicitly open, undecided follow-ups — not silently
dropped.

### Verification

`tests/database/reservation-hardening.test.ts` (10 cases): a valid
supporter reservation is created, its campaign-term snapshot verified
against the live campaign row, then cancelled with history preserved
(status + `cancelled_at`, row not deleted); a founder and a suspended
supporter are both rejected; a data-anomaly self-owned campaign (constructed
via service-role insert, since a supporter can never legitimately own a
campaign — roles are immutable, 0014) is rejected by the dedicated owner
guard; a draft campaign and an expired active campaign are both rejected; a
reward tier belonging to a different campaign is rejected; an amount below
the selected tier's floor is rejected; re-reserving refreshes the same row
in place (confirmed by row count, not just a returned ID); a non-owner
cannot cancel; the snapshot survives a founder's later campaign edit
(re-verified here independently of the equivalent Step 1B-era coverage); and
`campaign_interest_stats` drops a cancelled reservation's amount/count while
keeping the other supporter's. Exploit-first (test-bug class, same lesson as
Step 8 twice already): the campaign-edit-snapshot fixture's deadline wasn't
in the canonical Asia/Tashkent form, so `update_campaign_v1`'s economic-term
lock correctly rejected the "unchanged" edit — fixed by giving every fixture
campaign in this file a canonical default deadline, and by echoing the row's
actual stored values back in the edit payload rather than reconstructing
them. Final clean-stack suite: 9 files / 86 database tests. E2E: 12/12
Playwright specs, including the 2 new ones; the FAQ spec was proven
non-vacuous by temporarily reverting the copy fix and confirming it fails
exactly as expected, then restoring it and reconfirming a clean 12/12.

---

## ADR-017 — Server-side route protection layer added above unchanged database authorization

- Status: Accepted
- Date: 2026-08-03
- Owners: Engineering
- Related PR/migration: `codex/step-10-server-route-protection` / no migration (no schema/RPC change)

### Context

Every founder/supporter/admin route was gated only by proxy.ts's session
check (present vs. absent — no role or status) and, after that, a client
component (`FounderShell`/`SupporterShell`/`AdminShell`) that ran an
async `useEffect` to fetch the session and profile, then redirected on
failure. Until that effect resolved, the shell rendered `null` — a blank
screen while the browser round-tripped to Supabase. `AdminShell` additionally
had no separate suspended-account branch (it folded suspension into the
generic wrong-role `/login` redirect, with no sign-out and no toast),
unlike the founder/supporter shells. `utils/supabase/server.ts` (the
cookie-aware SSR client) existed but had exactly one caller — a Route
Handler — and had never been used to gate a layout.

### Decision

Added `utils/supabase/require-role.ts`: `requireUser`, `requireActiveUser`,
`requireFounder`, `requireSupporter`, `requireAdmin` — async server helpers
built on the existing SSR client, each calling `redirect()` (Next.js
`next/navigation`) before returning. `app/founder/layout.tsx`,
`app/supporter/layout.tsx`, and `app/admin/layout.tsx` became async Server
Components that call the matching helper first; the previous pathname-based
chrome-selection logic (deciding whether to wrap a route in the shell UI)
moved unchanged into a new client child component (`_components/*-layout-
client.tsx`) rendered only after the server check passes. No client-side
check was removed — `FounderShell`/`SupporterShell`/`AdminShell` keep their
own independent session/role/status verification as defense-in-depth,
consistent with ADR-002 ("Server layouts provide defense in depth and
better UX only"). `AdminShell`'s suspended handling was aligned with the
founder/supporter pattern (separate branch, sign-out, `/login?suspended=1`)
as a small, in-scope consistency fix, not a redesign. Because a Server
Component cannot mutate cookies during render, `requireActiveUser()`
redirects a suspended account to `/login?suspended=1` without first calling
`signOut()`; `/login`'s existing `?suspended=1` handler now calls
`supabase.auth.signOut()` itself on arrival, so both the old (shell-driven)
and new (server-driven) paths converge on the same fully-signed-out state.
Any error while resolving the session or profile (e.g. an unreachable or
misconfigured Supabase project) is treated as "not authenticated" — the
helper redirects to `/login` rather than throwing, matching the fallback
posture `utils/supabase/middleware.ts` already uses when Supabase env vars
are absent. `proxy.ts`, `utils/supabase/middleware.ts` (session refresh,
the unauthenticated gate, admin-host isolation), and
`components/ui/admin-mfa-gate.tsx` (AAL2, backed by the DB's `is_admin()`)
were not modified.

### Rationale

Middleware and the new layout-level helpers now cleanly separate concerns:
middleware answers "is there a session at all" (already correct, unchanged);
the layout answers "is this session allowed on this specific role's UI"
(previously answered only client-side, after render). This closes the actual
gap named by the roadmap task — a flash of a blank/loading shell before a
client-side redirect — without touching PostgreSQL/RLS, which remains the
final authorization boundary per ADR-002. Keeping the existing client checks
rather than deleting them is the conservative reading of the task's "remove
redundant client checks only when safe": Next.js layouts are not guaranteed
to re-run the server check on every client-side (`<Link>`) navigation within
the same segment the way a full server round trip does, so the client check
still has a legitimate, distinct defense-in-depth role.

### Consequences

An unauthenticated, wrong-role, or suspended request to a founder/supporter/
admin route is now rejected at the server layer before any protected HTML or
client JS ships, for every route under that layout (including the founder
campaign-preview route, which previously had no client-side auth check at
all because the old layout skipped the shell there). A misconfigured/
unreachable Supabase project degrades to the same `/login` redirect the rest
of the app already falls back to, rather than a 500. `AdminShell` now shows
the same suspended toast/sign-out UX the founder/supporter shells already
had. No RLS policy, RPC, or grant changed.

### Verification

`tests/unit/require-role.test.ts` (12 cases, mocking the SSR client and
`next/navigation`) covers all four personas from `05-testing-strategy.md`'s
role-enforcement suite reachable without a live database — no session, wrong
role, suspended, correct role — for every one of the five helpers, plus the
network/DB-error-becomes-redirect fallback. Exploit-first: temporarily
disabling `requireFounder`'s role comparison was confirmed to make exactly
the wrong-role test fail, then the check was restored and the suite
reconfirmed green. `tests/e2e/route-protection.spec.ts` (4 cases, dummy-
Supabase-env-safe) proves the unauthenticated redirect for the three
previously-uncovered dashboard routes happens at the HTTP layer
(`maxRedirects: 0` surfaces the raw 307, ruling out a client-side bounce),
and statically scans every built client chunk for
`SUPABASE_SERVICE_ROLE_KEY`/`createAdminClient` (BOUNDARY-001), finding
none. Authenticated-persona coverage (wrong-role, suspended, correct-role
render) was additionally verified live against the linked DEV project using
a real browser session and the real `founder2@example.com`/`admin@example.com`
demo accounts: a real founder session hitting `/supporter/dashboard` and
`/admin/dashboard` both produced a genuine 307 (confirmed in the dev-server
request log), landing on `/login` where the pre-existing role-based auto-
redirect bounced the still-valid founder session back to
`/founder/dashboard` (expected, unrelated to this change); the same
account's `profiles.status` was flipped to `suspended` via the service-role
client, after which `/founder/dashboard` produced a 307 to
`/login?suspended=1` and the login page rendered the real sign-in form
(confirming the session was actually cleared, not just redirected), and the
account was restored to `active` immediately after; a real admin login
rendered the live `/admin/dashboard` (real data, 200, no MFA challenge —
correct for `NEXT_PUBLIC_ADMIN_MFA_REQUIRED` off in dev) with no code
changes to `AdminMfaGate` or the admin-host logic in `proxy.ts`. Full
clean-stack suite: 9 files / 86 database tests (unchanged — no
migration this PR). Unit: 12 files / 143 tests. E2E: 16/16 Playwright
specs (4 new).

---

## ADR-018 — Founder moderation feedback and resubmission reuse existing database capability

- Status: Accepted
- Date: 2026-08-04
- Owners: Product and Engineering
- Related PR/migration: `codex/step-11-founder-critical-workflow` / no migration (no schema/RPC change)

### Context

`12-critical-frontend-workflows.md` covers three roles and explicitly permits
splitting into separate founder/supporter/administrator PRs. An audit of the
current repository found the administrator surface essentially complete
(moderation queue with required reasons, KYC decisions, suspend/reactivate,
audit log, announcements — all live and DB-backed) and the supporter surface
complete except for reservation _update_ discoverability. The founder surface
had the one genuinely blocking gap in the whole program, already flagged as
open in `STATUS.md` since Step 8 (ADR-015):

A founder whose submitted campaign an admin sends back to `draft` had **no
in-app path forward**. The rejection reason existed only inside a
`notifications` row's free-text message (constructed by
`admin_set_campaign_status`, migration 0017); the campaign detail page never
selected `status` at all, so it rendered a returned-for-changes campaign
identically to a live one; `project-card.tsx` badged `submitted` and
`cancelled` but not `draft`; and no app code anywhere performed the
`draft→submitted` transition. The founder was stuck.

### Decision

Scope this PR to the **founder** journey only; supporter and administrator
remain separate follow-up PRs (per the prompt's own splitting guidance and
ADR-008). Within that scope:

1. **Surface the moderation decision from the existing notification row**
   rather than adding a `rejection_reason` column and a migration.
   `admin_set_campaign_status` already writes an owner-scoped, admin-authored,
   reason-bearing `campaign_status` notification, and RLS already scopes
   `notifications` to the recipient. A new column would duplicate that data
   with no new capability, and would need backfilling for existing rows. The
   hook fetches it **only** when the campaign is `draft` or `cancelled` — the
   two states where it explains something — so live campaigns pay no extra
   query.
2. **Resubmit via the transition the database already permits**, not a new
   RPC. `enforce_campaign_status_by_owner` (0017, re-affirmed 0031) already
   allows exactly `draft→submitted` (gate on) and `draft→active` (gate off)
   for the owning founder and rejects every other status change. Adding an
   RPC would re-implement a check the trigger already enforces. `services/
campaign-service.ts#resubmitCampaign` reads the same `review_gate_enabled()`
   the create wizard uses to pick which target applies, then issues the
   ordinary owner-scoped UPDATE.
3. **Treat a zero-row UPDATE as an error, not success.** An owner-scoped
   UPDATE whose WHERE clause matches nothing the caller owns is a silent
   no-op under PostgREST — `error` is null and no exception is raised. Without
   a guard, a non-owner (or a stale slug) would produce a cheerful "Campaign
   resubmitted" toast having changed nothing. `resubmitCampaign` therefore
   `.select("id").maybeSingle()`s the row back and throws when it is absent.
   This was confirmed live, not assumed (see Verification).

Also in scope, as directly-related defects found during the same audit: the
missing `draft` badge on the founder project card; the absent dashboard
"next action" guidance (a founder had no prompt pointing them at a
returned campaign); and two silent-swallow error paths that made a genuine
Supabase failure indistinguishable from "no data"
(`use-project-updates.ts`, which said so in its own comment, and the shared
`hooks/use-notifications.ts`, which had no `catch` at all).

### Deliberate non-changes

- **No new migration.** Every capability used here already exists at the
  database boundary; this PR is frontend-only, consistent with Phase 5 being
  a frontend phase.
- **Payout/payment surfaces left as they are.** `PayoutStatusTracker`,
  founder/supporter payment settings tabs, and the admin pledges/payouts/
  refunds pages are all already `PAYMENTS_ENABLED`-gated (verified by reading
  each gate, not assumed) and are correctly invisible in the reservation MVP.
- **`platform-fee-card.tsx` on `/admin/settings` left ungated.** It edits a
  real setting consumed only by the dormant settlement RPC. Gating or
  relabelling it is an administrator-scope decision belonging to that PR.
- **Supporter reservation-update discoverability left open.** A supporter can
  today only change a reservation by reopening the reserve modal, which
  silently overwrites the prior one with no "you already reserved X" state.
  Real gap, supporter-scope, next PR.

### Consequences

The founder journey in `00-mvp-objective.md` §4 ("receive approval or
requested changes → publish approved campaign") is completable in-product for
the first time. Because the resubmit path rides the existing trigger rather
than a new RPC, its authorization story is exactly the one already tested by
`deadline-and-lifecycle.test.ts` and `role-enforcement.test.ts` — no new
database surface to secure. The moderation banner is presentation over data
the owner could already read, so it grants no new visibility.

### Verification

Live against the linked DEV project with **real authenticated sessions**
(admin, owning founder, and a second non-owning founder) driving the exact
queries the new code issues, under real RLS — 9/9 checks passed: an admin
`admin_set_campaign_status(... 'draft', reason)` succeeded; the owner's
campaign read returned `status='draft'`; the hook's notification query
resolved the admin's reason verbatim; **a non-owner founder's identical
resubmit UPDATE returned no row and left the status untouched** (the case the
select-back guard converts into an error); `review_gate_enabled()` returned
`true`; the owner's resubmit returned the row and moved the campaign to
`submitted`; and the post-resubmit status correctly falls outside the
feedback-fetch branch. The temporary fixture campaign used for this is
flagged for cleanup in `STATUS.md` — the delete was not authorized in-session.

`tests/unit/resubmit-campaign.test.ts` (5 cases) covers gate-on, gate-off,
the zero-row guard, a gate-lookup failure (must not guess a status), and an
update failure. Exploit-first: removing the `if (!data) throw` guard
reproduces exactly one failure, and the assertion output shows it returning
`{status: "submitted"}` — a false success — for a campaign the caller does
not own; restored and reconfirmed 136/136 unit tests.

**Not verified:** visual rendering of the two new components in a browser.
The Browser pane was unavailable for most of the session (not compositing
frames), and once available, repeated sign-in attempts tripped GoTrue rate
limiting; the same credentials authenticate from Node against the same
project, confirming the blocker is environmental rather than an app defect.
Compilation is covered by `tsc --noEmit` and the production build; the data
they render is covered by the live verification above.

---

## ADR-019 — Per-campaign Telegram channel, admin-provisioned at approval

- Status: Accepted
- Date: 2026-08-08
- Owners: Product and Engineering
- Related PR/migration: `feat/campaign-telegram-channel` / `0037_campaign_telegram_channel.sql`

### Context

Founders and supporters had no shared communication channel per campaign. The
only Telegram surface was `reward_tiers.telegram_link` (migration 0009): a
founder-supplied, per-reward-tier invite, shown to a supporter on
`/supporter/rewards` when they held an active reservation on that tier. It was
optional, frequently empty (the reward card had a "Group link coming soon"
placeholder for exactly that case), scoped to a tier rather than the project,
and entirely founder-controlled — nobody verified the link pointed anywhere
real.

The requested product model is different: **one channel per campaign, created
by hand by an administrator during approval**, whose link then unlocks a join
button for the founder (their campaign is live) and for supporters (they have
reserved).

This is a scope change relative to `03-engineering-roadmap.md` — Phase 5's
supporter and administrator slices were the queued work. It is recorded here
per `02-mvp-scope.md` §10.

### Decision

**1. A dedicated table, not a column on `campaigns`.**
Two existing grants make a `campaigns.telegram_link` column unsafe:
`0029` grants table-level `SELECT` on `public.campaigns` to `anon`, so the
invite would be readable by every anonymous visitor of a public campaign;
`0031` grants table-level `UPDATE` to `authenticated`, so the owning founder
could overwrite an admin-controlled value through the Data API. PostgreSQL
grants cannot subtract a single column from either, so a column would have
forced a rework of the whole campaigns ACL. `campaign_telegram_channels`
(campaign_id PK, invite_link, set_by, timestamps) gets its own ACL instead.

**2. No write grant for browser roles at all.**
`SELECT` to `authenticated` only — never `anon` — and no
`INSERT`/`UPDATE`/`DELETE` grant whatsoever. A direct PostgREST write fails at
the privilege layer, before RLS is consulted. Writes exist only through two
SECURITY DEFINER RPCs, both `is_admin()`-gated and both audited via
`_log_admin_action`. This is the posture `kyc_verifications` and
`transactions` already use.

**3. Read access is the relationship, enforced in the database.**
`can_read_campaign_telegram(campaign_id)`: the campaign owner, an authorized
admin, or a supporter with an **active** reservation on a campaign in a public
lifecycle state. The reservation arm deliberately mirrors the rule 0030
already applies to the tier invite in `supporter_reservation_display_rows()`,
so cancelling a reservation or taking a campaign down withdraws access on the
next read. No frontend component decides who sees the link — they render what
RLS returned.

**4. Activation requires a channel, enforced in one transaction.**
`admin_set_campaign_status` is replaced with a 4-argument version taking
`p_telegram_link`. On `submitted→active` it stores the link and flips the
status in the same transaction, so no campaign can reach `active` without a
channel for its participants to join. Reinstating (`cancelled→active`) reuses
the stored link unless a replacement is supplied. A link passed on a send-back
or takedown is **rejected**, not ignored (SQL-006). The 3-argument signature is
dropped rather than left as an overload: two overloads differing only by a
defaulted trailing argument is an ambiguity waiting to resolve wrongly.
`admin_set_campaign_telegram` is the separate out-of-band path for rotating an
expired invite or attaching one to a campaign approved before this migration.

**5. Link validation is host-anchored at both layers.**
`is_valid_telegram_invite()` (a DB `CHECK` constraint) and
`utils/telegram-link.ts` (the admin form's error message) both require
`https://t.me/…` or `https://telegram.me/…`, anchored so `https://t.me.evil.com/x`
and `https://evil.com/t.me/x` are rejected and only `https:` is accepted
(INPUT-001). The database constraint is the authority; the TS mirror exists
only so the operator learns of a rejection before the round trip (INPUT-003).

**6. The per-tier invite is retired from the UI, not deleted from the data.**
The field is removed from the founder create wizard and rewards tab, from
`reward-tiers-service.ts`, and from the supporter reward card. The
`reward_tiers.telegram_link` column, migration 0009, and both projections
(0029/0030) are untouched, and `saveRewardTiers` now **omits** the column from
its write payload rather than sending `null` — so retiring the feature
destroys no existing value and is reversible by restoring the UI.

### Consequences

Every newly approved campaign has a Telegram channel by construction.
Campaigns that were already `active` before this migration have no channel row
and no join button until an admin sets one from the campaign detail page —
a deliberate non-backfill, since no correct link can be invented for them.
The supporter's join button appears on the reservation confirmation and on the
campaign page; `/supporter/rewards` lost its tier button and gains no
replacement, per the chosen surface set. When payments eventually ship, the
post-payment moment reuses the same `TelegramJoinButton` and the same RLS rule
— the reservation arm of `can_read_campaign_telegram` is what would need
extending, not the UI.

### Verification

`tests/database/campaign-telegram.test.ts` (11 cases) under real authenticated
identities: activation without a link is refused and leaves the status
untouched; five malformed/lookalike/non-https links are each rejected; a valid
approval stores the link, activates, and writes the audit row; a link on a
send-back is rejected; reinstating reuses the stored link; founder, supporter,
and anonymous callers are blocked from both write RPCs; direct PostgREST
insert/update/delete against the table fails for founder, supporter, _and_
admin; anonymous callers and unrelated users read nothing; owner and admin
read the link; a supporter gains it on reservation and loses it on
cancellation; a takedown withdraws it from a still-reserving supporter while
the owner keeps it; and an admin can rotate it while an invalid rotation
leaves the stored value intact.
`tests/unit/telegram-link.test.ts` (7 cases) covers the validator, including
`t.me.evil.com`, `evil.com/t.me/`, `nott.me`, a `t.me` URL in a query string,
scheme-less and `javascript:` input, and the normalizer's refusal to rescue a
hostile string by prefixing `https://`.

---

## ADR-020 — Public catalogue, and cached public surfaces with admin-fired revalidation

- Status: Accepted
- Date: 2026-08-09
- Owners: Product and Engineering
- Related PR/migration: `codex/phase-3-public-discovery` / no migration

### Context

Two problems from the 2026-08-09 full project review (release-plan Phase 3):

1. **Anonymous visitors could not browse campaigns.** Discovery was limited to
   the landing page's featured sections; the real browse UI sits behind the
   supporter login, and landing cards navigated via `router.push` in onClick —
   invisible to crawlers, no middle-click. `02-mvp-scope.md` §2 lists a public
   "campaign catalogue" as included MVP functionality, but none existed. This
   is a **scope addition** recorded per §10: it validates supporter demand
   (the browse → detail → register-at-intent funnel) and materially grows the
   crawlable surface from ~10 URLs; no security/privacy implications beyond
   existing 0029 anon visibility; no schedule displacement (queued Phase 5
   slices completed first).
2. **Every public surface rendered `force-dynamic`** (ADR-009) so takedowns
   would be immediate — paying a live Supabase round trip on every request of
   every visitor, against a database that free-tier pauses. The takedown
   requirement is real; always-dynamic rendering was just the bluntest way to
   satisfy it.

### Decision

- **`/campaigns`** is a server-rendered public catalogue: cookie-less anon
  client, public lifecycle states only (0029 enforces this — the page adds no
  filtering of its own beyond status), client-side category filter,
  open-campaigns-first ordering, real `<Link>` cards, reserved-interest
  labelling throughout (PAY-005). Landing card navigation became real links;
  the navbar "Campaigns" item points at the catalogue.
- **Public surfaces are ISR-cached with on-demand invalidation**: landing,
  catalogue, and campaign detail at `revalidate = 300`, sitemap at `3600`.
  `services/admin-campaigns-service` calls the
  `revalidatePublicCampaignSurfaces()` server action after every successful
  moderation write (status transition, update takedown, testimonial
  curation), purging `/`, `/campaigns`, every `/campaigns/[id]` page, and
  `/sitemap.xml`. **A takedown therefore still disappears on the next
  request** — the ISR windows are only drift control for founder content
  edits (which have no server-side hook today; 5 minutes of staleness is the
  accepted cost, and ADR-009's immediacy guarantee is preserved where it
  matters, on moderation actions).
- The server action verifies the caller is an active admin (server actions
  are public HTTP endpoints) and no-ops otherwise. This gate protects the
  cache lever only; the moderation writes themselves remain authorized by
  `is_admin()` in the database (ADR-002) — the action grants nothing.
- **Failed public reads now throw instead of rendering empty.** Under ISR
  this is strictly better than the old behavior: a throwing revalidation
  keeps serving the last good page, and a throwing first render surfaces the
  error boundary instead of an empty marketplace or — the 0028 incident — a
  soft-404. `get-campaign.ts`'s exact incident line now checks its error.
- **`hasUsableSupabaseEnv()`** (`utils/supabase/public-env.ts`) replaces the
  three per-file env guards: CI/e2e's documented dummy env
  (`example.supabase.co` / anon key `dummy`) short-circuits to empty data so
  dummy-env builds still prerender, while a usable env fails loudly. The
  dummy values are now a contract shared with `.github/workflows/ci.yml` and
  `playwright.config.ts`.
- **Per-campaign OG images**: `/campaigns/[slug]` share cards use the
  campaign's first gallery image (thumbnail, then generic fallback) —
  Telegram being the primary share channel here.

### Consequences

Public pages are CDN-cacheable; the paused-database failure mode degrades to
stale-but-correct content instead of an error page on every request. New
campaigns and founder edits propagate within 5 minutes (or instantly when an
admin action fires). A future founder-edit hook could call the same action
for instant propagation if 5 minutes proves too slow. The catalogue's
client-side category filter deliberately keeps one cacheable URL; per-category
SEO landing pages remain a possible later addition.

### Verification

`npm run check:messages` (1946 keys, parity), `tsc --noEmit`, `npm run lint`,
and a dummy-env `next build` — which now actually PRERENDERS the four public
routes (they appear as static/ISR in the build output rather than ƒ dynamic).
Live against dev: the catalogue renders with category filtering and real
links; a no-image campaign falls back to the generic og:image while a
temporarily attached gallery URL surfaces in og:image/twitter:image
(reverted); admin not-found/detail regression checks passed. The
admin-transition purge path is exercised by code review + typecheck (driving
a real takedown against dev was not done — reverting a live campaign's
status for a cache test would rewrite real dev state; the action is a thin
composition of framework primitives).

## 2026-09-24 — Complete Supabase runtime replacement

The user requested replacing Supabase completely with Vercel-associated services
and confirmed that no Uzbekistan identity-document storage exists yet; prepare
that connection without a foreign fallback.

Use Neon PostgreSQL in Frankfurt through Vercel Marketplace, Better Auth in the
Next.js application, and Vercel Blob for public media. Vercel Postgres is no
longer a standalone product. Custom Better Auth keeps the required password,
email verification/reset, TOTP and recovery-code flows while PostgreSQL remains
the authorization boundary. Every administrator now needs a live MFA-verified
session, including when no factor was previously enrolled.

Replay the immutable 37-migration history on a fresh database with compatibility
identity tables and a storage registry, then apply `database/0038` and `0039`. Retain ordinary
PostgREST query behavior through Neon Data API, exposing only `public` and
preserving column grants. Authentication tables stay in private `identity`.
Server-issued ES256 tokens expire after 60 seconds. Source sessions and MFA
factors are not imported; bcrypt hashes and account IDs are preserved.

Public files upload directly to Blob using scoped tokens. Passport/selfie/KYC
bytes upload directly to a private Uzbekistan S3-compatible endpoint. Conditional
PUT prevents overwriting evidence; HEAD verification creates a server-only
attestation required for metadata insertion. Until a qualified UZ provider is
configured, document operations fail closed. No source resources are deleted.

The amended 2026 personal-data law and approved-country list support evaluating
Germany for ordinary records; biometric classification, processors, backups,
registration and the complete arrangement still require legal review. Free Neon
capacity does not establish Vercel Hobby eligibility for this platform. Sources,
configuration and cutover steps are in `docs/VERCEL-BACKEND.md`.

Validation uses disposable PostgreSQL with the production driver and auth handler,
including live MFA assurance and an exact 20-table legacy import. Deployed Data
API/provider behavior is a separate required staging gate. Historical Supabase
scripts and SQL remain only for migration/diagnostic reference.

### Production provisioning and Neon compatibility — 24 September 2026

The owner expanded the deployment scope to production. Production and Preview
use separate Neon databases, Blob stores and auth/signing secrets. Production
uses the verified canonical `www.1fund.uz` origin. Pin application functions to
Frankfurt beside the databases; a preview build must never be promoted with
staging credentials into production. Validate a separate production deployment
before assigning the live domains.

The first real Neon migration revealed that `pg_session_jwt` creates its `auth`
schema under the provider's `cloud_admin` owner. The application cannot create
compatibility tables there. Keep those tables in private `identity` instead;
remap only `auth.users`/`auth.mfa_factors` references during historical replay and
checksum the executed SQL. Do not change the historical source files, alter
provider-owned helpers, or broaden schema access. All 39 migrations now apply on
the real production target; identity/profile privacy and finance/admin boundaries
were checked there without importing customer data.

### Private test release, provider recovery and auth design — 24 September 2026

The owner declined a paid Vercel upgrade and chose a test release for now. Do not
merge/cut over the live site or buy hosting. The owner also confirmed a MyID
contract but no technical access; request the contracted web method and sandbox
access before implementing it. Provider-hosted identity capture may avoid storing
raw identity evidence in 1Fund, subject to the contract and legal review. Keep
MyID disabled and manual storage fail-closed in the meantime.

Neon Data API must be enabled before application roles are created. Its documented
skip_auth_schema option did not resolve the old target's role collision, and
roles were also copied onto a pre-migration recovery branch. Preserve both. A
fresh Free 1fund-neon-live resource was initialized API-first and all 40 migrations
applied; it is not connected to a live Vercel environment. Staging also has all
40 migrations and real Data API checks now pass. Bootstrap avoids regranting
provider-owned role membership. Migration 0040 grants only SET on anon to the
existing Data API authenticator, without INHERIT or service-role access.

Use one 8px control radius and shared button/field styles across auth and common
controls. Auth screens share a responsive layout and explicit field/busy states.
Role selection uses explanatory radio cards, while password/MFA/email controls
preserve the existing authentication behavior. Remove landing affordances that
pretended to work. See docs/AUTH-DESIGN-REVIEW.md for scope and evidence.

Matching public/admin hosts represent a shared origin, as the environment
contract allows. Only a different admin host activates dedicated-host isolation.
Regression tests cover both; database and MFA enforcement remain mandatory.

### Real checkout, manual refunds and paid group access — 24 September 2026

The owner explicitly superseded the no-payment posture: keep checkout available,
attempt the real Xazna path and show actual failures. Continue on the existing
Neon/Better Auth migration branch, not the old Supabase working copy. The sole
payment destination is 1Fund’s merchant account; refunds are manual bank work.
Reservations do not confer private Telegram access. Only an authenticated bank
callback can create paid financial records and the accompanying notification.

0043 restores only guarded invoice initiation to active supporters. Legacy
create_pledge and direct finance writes stay revoked. Invoice retries reuse the
same intent, inventory holds prevent overselling, and paid public aggregates
exclude reservations. This payment instruction does not itself switch the live
domain away from the earlier deployment. See BANK-SETUP.md for bank inputs.

### Live Neon cutover with a fresh database — 24 September 2026

The owner subsequently authorized switching the production link to the new
backend. The old Supabase hostname no longer resolved, preventing a source
inventory or export. Given the explicit choice, the owner selected **start fresh
on Neon and preserve the old backend**. Do not infer that old records were copied
or delete any old resources. Production now uses the prepared `1fund-neon-live`
database; staging remains separate. Existing accounts must be created again.

Deploy a build made with production configuration, not staging credentials. The
live cutover does not assert successful bank or identity-provider acceptance:
missing bank setup remains a real error and private identity uploads remain
unavailable without the required provider. No plan upgrade was authorized or
purchased. Preserve the earlier deployment, but its unreachable database means
restoring its alias alone would not restore a healthy application.

### Identity verification paused pending policy — 25 September 2026

The owner asked to hide everything related to identity verification from founder,
supporter, admin and public interfaces until deciding Uzbekistan storage and
verification policy. Workflows must function without KYC in the meantime.
This supersedes previous verified-founder requirements, including the completed
but unreleased manual KYC implementation in this branch.

Keep the implementation and private records dormant, with an explicit false
application flag and a migration-owned database function. Migration 0046 removes
only the identity prerequisite from approval/reinstatement and invoice creation,
blocks KYC RPCs and direct upload/metadata intake, and never fabricates a verified
profile. Close HTTP intake/review/download routes, hide stale notifications and
badges, and remove public claims that creators pass identity checks. Account email
confirmation, admin MFA, active roles, ownership, campaign moderation, Telegram
setup and bank-controlled settlement remain required. Reactivation needs another
owner decision and coordinated database/application changes; storage credentials
alone must not enable collection. See [KYC operations](../KYC-OPERATIONS.md).

### Canonical domain and an honest crawl surface (SEO) — 24 September 2026

The owner chose `https://1fund.uz` (apex) as the only public address. Canonical
tags, the sitemap and structured data already use it (`constants/site.ts`), so
the Vercel domain config must serve the apex and permanently redirect `www` to
it (runbook §10.1). Measured before this change: the apex answered `307 → www`,
`1fund-chi.vercel.app` served an indexable duplicate, an unknown campaign slug
returned HTTP 200, and the sitemap stamped every URL "modified now".

Code redirects only the production `*.vercel.app` aliases (308, GET/HEAD,
never `/api/*` or `/auth/*`, never the admin host, never outside
`VERCEL_ENV=production`; `utils/seo.ts`). `www` stays a dashboard rule because
a code-side `www → apex` rule would loop against Vercel's current
`apex → www` redirect. Canonicals are set per page, never in the root layout,
which every page would inherit. Unknown, pre-live or taken-down campaigns are
real 404s. Login and forgot-password are `noindex, follow`; login and register
leave the sitemap, whose `lastModified` is now only stated when true.
Google/Yandex/Bing ownership tags come from build-time env.

Consequence: a production build without a usable Data API env now answers
campaign URLs with 404 (cached for up to the 300 s ISR window) instead of a
200 "not found" screen, which makes env misconfiguration more urgent.
Per-language URLs still need their own decision. Evidence:
`tests/unit/seo.test.ts` and four E2E smoke specs.
