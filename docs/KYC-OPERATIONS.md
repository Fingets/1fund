# Manual founder verification

## Current state: paused by owner — 25 September 2026

Do not collect identity documents or start reviews. The owner has not approved
Uzbekistan storage or retention policy. Founder/supporter verification panels,
admin KYC navigation/queue/metrics, public badges/claims and KYC notifications
are hidden. `/admin/kyc`, `/api/kyc` and `/api/storage/kyc` are unavailable.

Migration **0046** closes authenticated metadata/upload intake and KYC decision
RPCs. It removes the identity prerequisite from campaign approval/reinstatement
and Xazna invoice creation. Founders remain unverified; existing private evidence
and review history are preserved. Email confirmation, active-role/ownership checks,
admin MFA, campaign moderation, deadlines, Telegram setup and bank confirmation
remain enforced. A founder’s identity status is not a campaign eligibility gate
during this pause.

Apply migrations through 0046 to the release database before deploying this UI.
A UI-only release would leave approval/checkout blocked in the older database.
The pause is explicit in both `IDENTITY_VERIFICATION_ENABLED = false` and
`public.identity_verification_enabled() = false`; credentials cannot turn it on.
Do not roll back just the application to an enabled KYC build during the pause.

Reactivation requires an owner decision, approved provider/location, retention
and privacy policy, reviewer readiness, a **new** migration enabling the database
function, and a coordinated application flag change. Run enabled and paused
database suites and real-provider acceptance before release. Do not edit applied
migrations or mark profiles verified to bypass eligibility checks. The procedures
below describe the dormant implementation for that future decision.

The MVP uses Neon and Better Auth. Public media remain on Vercel Blob; identity
files go directly from the browser to private S3 storage physically hosted in
Uzbekistan. No Supabase project is required. MyID remains dormant until provider
onboarding is complete.

## Scope and ownership

- Founders confirm email, enter their legal name, select one to four passport/ID
  files and explicitly consent to manual review. Company applicants also provide
  registered name, registration number and evidence of authority.
- Supporters confirm email only. Identity-document collection is blocked for
  them by the API/database. Payment-provider checks remain separate.
- Assign a primary reviewer and backup with individual admin accounts and MFA.
  Aim to respond by the next business day; this is an operating target.
- “Identity checked” does not certify address, accreditation, campaign quality,
  delivery or financial returns. Campaign approval is a separate review.

## Reviewer procedure

1. Sign in with MFA and open Admin → KYC. Open every attached file. Arrange a
   live video call or meeting using the applicant’s contact details. Do not record
   calls or copy evidence to email, chat, personal drives or tickets. Use a managed
   device with controlled downloads and hardened document viewers.
2. Check that the ID is readable, current and appears authentic; match the full
   legal name and live person to the photo. For a company, check registration and
   authority. A checklist is a reviewer attestation, not automated fraud detection.
3. Select the meeting method and explicitly confirm every required check. Approve
   only the displayed submission. Address and accreditation remain false.
4. Request changes with a clear reason and next steps when evidence is incomplete
   or inconsistent. Do not include ID numbers in the reason. The founder receives
   an in-app notification, sees the reason in Settings → Verification, and uploads
   new copies. Used evidence cannot be reused; unsubmitted drafts remain selectable.
5. A stale-review error means the record has changed. Close and refresh; do not
   bypass the guarded API.
6. Revoke with a reason when a new identity review is needed. The original review
   stays in history; the badge is removed and new campaign approvals are blocked.
   Review existing live campaigns separately in Admin → Campaigns, including
   payment/payout implications through their existing procedures.

The record includes the exact evidence IDs, consent version/time, submitted
details, reviewer, method, checklist, decision and reason. Audit events contain
references and decisions, not document bytes, legal names or rejection text.
Private provider events preserve revocation feedback after resubmission; only the
owner and MFA-authenticated admins can read it. Downloads use 60-second signed
URLs; application responses use no-store.

## Real-data release gates

The owner confirmed on 25 September 2026 that **no retention/storage policy is
approved** and supplied no working verification environment for this task.
Before collecting real IDs, record:

- Actual provider/hosting/backup locations, restricted access, incident procedures
  and a private Uzbekistan-hosted bucket with HTTPS.
- Approved purpose, consent/privacy wording, reviewed-evidence and abandoned-upload
  retention, legal holds, account deletion, backups and the deletion owner.
  Do not invent a statutory period.
- Named primary/backup reviewers and an escalation contact.

Set server-only `KYC_S3_ENDPOINT`, `KYC_S3_REGION`, `KYC_S3_BUCKET`,
`KYC_S3_ACCESS_KEY_ID`, `KYC_S3_SECRET_ACCESS_KEY` and
`KYC_STORAGE_COUNTRY=UZ`. The country flag is an operator assertion, not a
geolocation guarantee. Missing configuration leaves uploads visibly unavailable.
Never substitute public Blob or route identity bytes through Vercel.

The provider must enforce private GET/HEAD and conditional PUT
(`If-None-Match: *`). Configure CORS for the exact app origin and Content-Type /
If-None-Match headers; check the deployed CSP permits the configured endpoint.
Require encryption and least-privilege credentials. Do not log signed URLs.
HEAD attests existence, size and declared MIME, not contents or malware safety.

With synthetic files on deployed Neon, verify direct upload, completion,
owner/admin-only download, MFA denial, missing-object handling,
reject → resubmit → approve, stale decisions, notifications, badge and campaign
gate. Include the dedicated admin host. Credentials alone do not prove acceptance.

## Retention planning

Automatic deletion is disabled. No storage lifecycle rule is created. The optional
read-only report requires explicit `KYC_RETENTION_DAYS` and
`KYC_DRAFT_RETENTION_DAYS`; both are unset by default:

```powershell
node --env-file=.env.local scripts/kyc-retention-report.mjs
```

It returns aggregate age counts, excludes accounts with pending reviews, and
never reads document bytes, prints private paths or deletes data. Setting the
values does not approve a policy. Define holds and coordinated deletion of objects,
versions, backups, attestations and metadata before implementing a purge job.
Historical review/audit retention also requires a policy decision.

## Migration and rollback

Apply `database/0045_manual_kyc_submissions.sql` using the normal Neon migrator.
Ship the API and role surfaces together. Old no-argument submit/profile-wide
approve RPCs intentionally refuse writes. Legacy pending requests lack consent
and snapshots, so they are returned for resubmission. Verified history remains;
revoke and re-check any legacy record without sufficient supporting evidence.

Keep the migration on rollback. Disable intake and fix forward: reverting only
the UI calls retired RPCs. Do not restore broad approval or delete review history.
This implementation task did not apply live migrations or deploy.

## Local evidence

`yarn test:db` runs actual migrations, Better Auth tables, RLS and RPCs against
disposable PostgreSQL (PGlite), with no Docker or live credentials. Coverage
includes roles/status/MFA, consent and evidence, immutable submissions,
reject/resubmit/approve, stale reviews, company authority, exact evidence stamping,
audit/notifications, revocation, campaign gating and read-only retention planning.
`yarn test` covers API origin/session checks, safe errors, snapshot reads and
client validation alongside the existing upload tests.

Database types were generated from all 45 migrations using the official
`@supabase/postgrest-typegen@0.2.3` introspector on disposable PostgreSQL
(public schema, one-to-one detection). Normal `gen:types` remains available for
configured environments with Docker.

Automatic approval review rejected the local preview-server launch with
“blocked by policy.” The temporary preview route was removed. Authenticated
browser and real private-provider end-to-end acceptance remain release gates.
