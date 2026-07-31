# 1Fund Reservation MVP Launch Checklist

A checked box requires evidence. Do not mark an item complete based only on visual inspection or intention.

## 1. Repository and secrets

- [ ] Supabase service-role key exposed in any shared archive has been rotated.
- [ ] Database password exposed in any shared archive has been rotated.
- [ ] Payment/webhook credentials exposed in any shared archive have been rotated.
- [ ] `.env.local`, `.git`, `.vercel`, local `.claude` state, and Supabase temp metadata are excluded from external archives.
- [ ] `.env.example` contains no real secrets.
- [ ] Secret scanning runs in CI.
- [ ] Production secrets are isolated from development and staging.
- [ ] Service-role utilities are server-only.

## 2. Profile privacy

- [ ] Anonymous users cannot select the complete `profiles` table.
- [ ] `public_profiles` or equivalent contains only approved public fields.
- [ ] Users can read their own complete profile.
- [ ] Users cannot read another user's private fields.
- [ ] Users cannot change role, account status, or verification state.
- [ ] Admin profile access is database-authorized.
- [ ] Automated profile privacy tests pass.

## 3. Campaign privacy and authorization

- [ ] Anonymous users can read only intentionally public campaign states.
- [ ] Draft, submitted, rejected, and other private campaigns are protected.
- [ ] Child campaign records follow parent visibility.
- [ ] Only active founders can create campaigns.
- [ ] Only owners or authorized admins can modify campaigns.
- [ ] Suspended founders cannot write.
- [ ] Founder self-approval is impossible.
- [ ] Automated campaign visibility and ownership tests pass.

## 4. Campaign integrity

- [ ] Campaign creation is transactional.
- [ ] Campaign editing and child replacement are transactional.
- [ ] Slug creation is collision-safe.
- [ ] Campaign version/concurrency protection exists.
- [ ] Stale edits produce a clear conflict.
- [ ] The `Asia/Tashkent` deadline rule is documented and implemented once.
- [ ] Expired campaigns reject open-campaign operations.
- [ ] Economic terms are protected after submission.
- [ ] Lifecycle transitions occur through validated functions.
- [ ] Material transitions are audited.
- [ ] Transaction and lifecycle tests pass.

## 5. Reservation integrity

- [ ] Only active supporters can create reservations.
- [ ] Founders cannot use supporter-only reservation operations.
- [ ] Campaign owners cannot reserve their own campaign.
- [ ] Reservation creation validates campaign status and deadline.
- [ ] Reward belongs to the selected campaign.
- [ ] Amount rules are enforced in the database.
- [ ] Duplicate-active-reservation policy is implemented.
- [ ] Reservation snapshots preserve relevant terms.
- [ ] Only the owner can update or cancel a reservation.
- [ ] Cancellation preserves history.
- [ ] Founder aggregates use active reservation interest.
- [ ] Reservation tests pass.

## 6. Payment shutdown

- [ ] Real payment navigation is absent or disabled.
- [ ] Payment pages cannot initiate live money movement.
- [ ] Direct pledge insertion is revoked.
- [ ] Legacy pledge RPC execution is revoked.
- [ ] Browser code cannot select financial statuses or transaction references.
- [ ] Raw card number and CVV inputs are absent.
- [ ] Dormant provider endpoints fail safely when disabled/unconfigured.
- [ ] No UI, email, legal text, analytics, or export describes reservations as collected money.
- [ ] Adversarial finance-shutdown tests pass.

## 7. Storage and KYC

- [ ] KYC storage is private.
- [ ] KYC upload paths enforce authenticated ownership.
- [ ] Campaign and avatar uploads enforce ownership and account status.
- [ ] MIME type and size limits are enforced.
- [ ] A user cannot overwrite another user's object.
- [ ] Public campaign media exposure matches campaign visibility.
- [ ] KYC review access is audited where required.
- [ ] Storage policy tests pass.

## 8. Server and frontend boundaries

- [ ] Founder routes are protected server-side.
- [ ] Supporter routes are protected server-side.
- [ ] Admin routes are protected server-side.
- [ ] Suspended-account handling is implemented.
- [ ] Protected UI does not flash before redirects.
- [ ] Service-role code is absent from client bundles.
- [ ] Database authorization remains the final boundary.

## 9. Critical workflows

- [ ] Founder can register, create, preview, submit, and respond to moderation.
- [ ] Admin can review campaign and KYC submissions.
- [ ] Admin actions show confirmation and outcomes.
- [ ] Supporter can browse, reserve, update, and cancel.
- [ ] Founder can see reservation-interest aggregates.
- [ ] All primary flows work on desktop.
- [ ] All primary flows work on mobile.
- [ ] No required action depends on manual database editing.

## 10. Error handling and accessibility

- [ ] Loading, empty, success, permission, validation, network, and server-error states are distinct.
- [ ] Supabase errors are not discarded.
- [ ] Unexpected errors reach monitoring.
- [ ] Sensitive KYC data is excluded from telemetry.
- [ ] Critical form labels are programmatically connected.
- [ ] Field errors use accessible descriptions and invalid state.
- [ ] Dialog focus behavior is correct.
- [ ] Keyboard navigation works.
- [ ] Status is not expressed only by color.
- [ ] Reduced-motion preferences are respected.
- [ ] Unsafe URL protocols are rejected.
- [ ] Unsafe uploads are rejected.

## 11. Localization and content

- [ ] EN/UZ/RU critical catalogs have parity.
- [ ] `npm run check:messages` passes.
- [ ] Reservation terminology is consistent in all languages.
- [ ] Public product numbers and fees do not contradict the no-payment MVP.
- [ ] Privacy and KYC explanations are accurate.
- [ ] Legal pages have completed required review or an explicit documented launch decision.

## 12. Testing and CI

- [ ] Typecheck passes.
- [ ] Lint passes.
- [ ] Format check passes.
- [ ] Translation check passes.
- [ ] Unit tests pass.
- [ ] Database integration tests pass.
- [ ] Production build passes.
- [ ] Playwright critical journeys pass.
- [ ] Secret scan passes.
- [ ] Dependency scan has no unaccepted critical issue.
- [ ] `main` is protected by required checks.

## 13. Environments and operations

- [ ] Development, staging, and production are isolated.
- [ ] Staging closely represents production.
- [ ] Email confirmation and SMTP are configured.
- [ ] Auth redirect allowlist is correct.
- [ ] CAPTCHA/rate limits are configured where required.
- [ ] Admin MFA is mandatory in production.
- [ ] Monitoring release/environment tags are correct.
- [ ] Database backups are configured.
- [ ] Storage backup strategy is documented.
- [ ] A restore has been executed successfully.
- [ ] Deployment rollback has been tested or rehearsed.
- [ ] Incident, compromised-account, unsafe-campaign, failed-migration, and credential-exposure runbooks exist.

## 14. Private beta

- [ ] Controlled founder cohort completed onboarding.
- [ ] Controlled supporter cohort completed reservations.
- [ ] Operators completed moderation and support exercises.
- [ ] Direct API/RLS tests found no bypass.
- [ ] Users understood that no payment was collected.
- [ ] Beta errors and support requests were reviewed.
- [ ] All P0 issues are closed.
- [ ] All P1 issues are closed.
- [ ] Accepted P2/P3 issues are documented.

## 15. Final approval

- [ ] Engineering owner sign-off.
- [ ] Product owner sign-off.
- [ ] Operations owner sign-off.
- [ ] Security review sign-off.
- [ ] Launch date and rollback owner recorded.
- [ ] `STATUS.md` identifies the release commit and migration state.
