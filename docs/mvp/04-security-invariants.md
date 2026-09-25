# 1Fund Security and Data-Integrity Invariants

These rules are non-negotiable. Implementations may change, but these outcomes must remain true.

Every invariant must be enforced at the strongest applicable boundary and must have automated evidence.

The owner’s 25 September 2026 verification pause removes identity-verification
prerequisites from campaign activation and checkout until policy approval.
KYC collection/review is closed; existing private records stay protected.
Email confirmation, admin MFA, active roles, ownership, moderation and financial
integrity rules remain mandatory. See [KYC operations](../KYC-OPERATIONS.md).

## 1. Identity and session invariants

### AUTH-001

Every protected operation uses the authenticated Supabase user identity. A request-supplied user ID is never trusted as proof of identity.

### AUTH-002

A missing or invalid session cannot access founder, supporter, or administrator operations.

### AUTH-003

An administrator account must be active and, for sensitive operations, satisfy the configured AAL2/MFA requirement.

### AUTH-004

Signup metadata cannot create an administrator or set a privileged account status.

### AUTH-005

A suspended user cannot perform protected writes, regardless of an existing session cookie.

## 2. Profile privacy invariants

### PROFILE-001

Anonymous users cannot select from the complete `profiles` table.

### PROFILE-002

A normal authenticated user can read their own complete profile but not another user's private profile fields.

### PROFILE-003

Public profile access is allowlist-based through a narrow projection such as `public_profiles`.

### PROFILE-004

Phone, private location, investment preferences, notification preferences, referral balances, KYC data, internal status, and administrative notes are not publicly exposed.

### PROFILE-005

Users cannot update `role`, `status`, `identity_verified`, or other privileged columns through ordinary profile updates.

## 3. Campaign visibility invariants

### CAMPAIGN-001

Anonymous and ordinary public readers can access only intentionally public campaign states.

### CAMPAIGN-002

A founder can access their own campaign in allowed private states.

### CAMPAIGN-003

A founder cannot read another founder's unpublished campaign unless an explicit product rule grants access.

### CAMPAIGN-004

Reward tiers, milestones, team members, updates, media, and other campaign children inherit the visibility of the parent campaign.

### CAMPAIGN-005

Client-side filtering is not treated as campaign privacy.

## 4. Role and ownership invariants

### ROLE-001

Only an active founder can create a campaign.

### ROLE-002

Only the campaign owner or an authorized administrator can modify a campaign, subject to lifecycle restrictions.

### ROLE-003

Only an active supporter can create or modify a supporter reservation.

### ROLE-004

A founder cannot reserve their own campaign.

### ROLE-005

A user cannot update, cancel, or read private details of another user's reservation unless authorized as an administrator or campaign owner under a documented projection.

### ROLE-006

Administrator authorization is enforced in the database, not only in `/admin` navigation or layouts.

## 5. Campaign lifecycle invariants

### LIFE-001

A founder cannot self-approve or directly activate a campaign.

### LIFE-002

Campaign status changes occur through explicit, validated transitions.

### LIFE-003

An expired campaign cannot accept a reservation, pledge, or payment initiation.

### LIFE-004

All code uses one canonical definition of whether a campaign is open.

### LIFE-005

The product deadline is evaluated according to the documented `Asia/Tashkent` business-date rule.

### LIFE-006

Funding goal, deadline, currency, funding model, reward price, and reward quantity cannot be silently changed after submission or activation.

### LIFE-007

Material amendments require a documented re-review process and are audited.

### LIFE-008

Campaign create and complex update operations are atomic.

### LIFE-009

Concurrent edits cannot silently overwrite a newer campaign version.

## 6. Reservation invariants

### RES-001

A reservation represents intended interest, not collected money.

### RES-002

Reservation creation verifies supporter role, account status, campaign state, deadline, non-self-reservation, reward ownership, and amount rules.

### RES-003

The system has a deterministic policy for duplicate active reservations.

### RES-004

A reservation stores snapshots sufficient to explain the campaign and reward terms presented at creation.

### RES-005

Only the reservation owner can update or cancel it, unless an explicit audited admin operation exists.

### RES-006

Cancellation preserves historical records and auditability.

### RES-007

Founder aggregates use active reservations and are labelled as intended or reserved interest.

## 7. Payment and financial invariants for the reservation MVP

### PAY-001

Real payment collection is disabled at UI, route, RPC, grant, and direct-table levels.

### PAY-002

The browser cannot insert a pledge or select a financial status.

### PAY-003

The browser cannot provide authoritative captured amounts, transaction references, refund states, payout states, or settlement outcomes.

### PAY-004

Legacy `create_pledge` execution and direct pledge insertion are unavailable to ordinary authenticated users.

### PAY-005

No page, email, analytics value, or export describes reservation interest as money collected.

### PAY-006

Raw card number and CVV data are never collected or stored by 1Fund application forms.

### PAY-007

If payment code remains dormant, its credentials remain server-only and its endpoints fail safely when disabled or unconfigured.

## 8. RPC and SQL invariants

### SQL-001

Historical production migrations are not edited. Corrective behavior is introduced through new migrations.

### SQL-002

`SECURITY DEFINER` functions use a safe, explicit `search_path` and schema-qualified objects.

### SQL-003

Execution grants are explicit and minimal. Public or authenticated execution is revoked when not needed.

### SQL-004

RLS policies avoid broad `using (true)` or `with check (true)` on private or mutable data.

### SQL-005

Ownership and role checks are performed using trusted database identity.

### SQL-006

RPC errors are specific enough for clients to distinguish validation, authorization, conflict, and unavailable-feature failures without leaking sensitive details.

### SQL-007

Views that expose protected data use an appropriate security model and do not accidentally bypass caller RLS intent.

## 9. Storage invariants

### STORAGE-001

KYC documents are private.

### STORAGE-002

Object paths are generated or validated against authenticated ownership.

### STORAGE-003

Upload authorization checks active account status and required role.

### STORAGE-004

Allowed MIME types, file sizes, and extensions are validated.

### STORAGE-005

A user cannot overwrite or delete another user's object by choosing a path.

### STORAGE-006

Public campaign media is public only when intended and does not reveal private draft content through predictable object URLs.

## 10. Browser/server boundary invariants

### BOUNDARY-001

The Supabase service-role key is never imported into a browser-compatible module.

### BOUNDARY-002

Server-only modules are clearly isolated and marked where supported.

### BOUNDARY-003

Environment variables without an intentional public prefix are never exposed to client bundles.

### BOUNDARY-004

Server-side route protection improves UX but is not treated as a replacement for RLS.

## 11. Input and output invariants

### INPUT-001

User-provided URLs permit only approved protocols and, where required, approved hosts.

### INPUT-002

Rich or user-provided text is rendered without creating an XSS path.

### INPUT-003

User-facing validation exists for usability, and database constraints exist for integrity.

### INPUT-004

Errors shown to users do not expose SQL, secrets, tokens, or private records.

### INPUT-005

Unexpected failures are reported to monitoring without sending KYC documents or unnecessary personal data.

## 12. Audit and operations invariants

### OPS-001

Sensitive administrator actions generate immutable audit records.

### OPS-002

Campaign moderation decisions include actor, action, target, timestamp, and reason where required.

### OPS-003

Credential rotation, incident response, backup restoration, and rollback procedures are documented.

### OPS-004

Production seed or destructive scripts refuse unsafe targets unless an explicit exceptional control is used.

### OPS-005

A launch cannot proceed with an open P0 security/data-loss issue or P1 primary-flow blocker.

## 13. Required adversarial personas

Every relevant security test plan should consider:

- anonymous caller;
- unauthenticated expired session;
- active supporter;
- active founder;
- founder who does not own the campaign;
- suspended supporter;
- suspended founder;
- active administrator without AAL2 where AAL2 is required;
- active administrator with AAL2;
- caller using the Supabase API directly rather than the UI.
