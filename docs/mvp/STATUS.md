# 1Fund MVP Implementation Status

This file is the handoff point between Claude Code/Codex sessions. Update it in every completed implementation PR.

## Program state

- Current program: Reservation MVP hardening
- Current phase: Phase 1 (Authorization and database security) in progress; PR 1A/1B/1C complete, PR 1D next
- Current review date: 2026-08-01
- Latest existing migration observed: `0031_role_status_enforcement.sql`
- Payment posture: Disabled for MVP
- Repository state: sanitized; verification baseline green; profile, campaign visibility, role, status, and ownership boundaries hardened in DEV

## Latest completed PR

- PR/branch: `codex/step-3-role-enforcement`
- Commit: this status record ships in the verified Step 3 branch commit; use branch HEAD
- Date: 2026-08-01
- Summary: Completed Step 3 / PR 1C role, status, and ownership enforcement.
  - Added canonical active-user, founder, supporter, admin, and campaign-owner
    helpers and used them consistently in RLS and security-definer RPCs.
  - Restricted campaign/content writes to active owning founders; reservation
    operations to active supporters acting on their own rows; KYC submission to
    the active founder/supporter owner; and notification writes to the active
    recipient's `read` column only.
  - Preserved the existing admin compatibility rule: active admins without a
    verified factor can enroll, while admins with a verified factor require an
    AAL2 session. Suspended admins are always denied. Campaign activation also
    requires an active, verified founder owner.
  - Hardened campaign image/video and avatar mutations with role/status and
    owner-folder checks while preserving current public reads. Full object-to-
    campaign linkage and private delivery remain the Storage roadmap task.
  - Added a rollout preflight that aborts on legacy non-founder campaign owners
    or non-supporter reservation owners instead of guessing a destructive
    repair. DEV passed with zero invalid rows.
  - Added adversarial Auth/PostgREST/Storage/MFA coverage. The final clean-stack
    suite passes 41/41 database tests, including fresh-install testimonial ACLs.
  - Applied only `0031` to the documented linked DEV project and regenerated
    types; staging and production were not changed.

## Previous PR — Step 2 / PR 1B campaign visibility

- PR/branch: `codex/step-2-campaign-visibility`
- Commit: `49f65a8`
- Date: 2026-08-01
- Summary: Completed Step 2 / PR 1B campaign visibility.
  - Replaced unconditional campaign/content reads with one database-enforced
    lifecycle, owner, and admin rule for campaigns, tiers, updates, milestones,
    team members, media fields, and reservation-interest aggregates.
  - Removed the private tier Telegram link from browser base-table reads and
    added owner/admin and reservation-owner projections.
  - Preserved supporter history after campaign takedown through a minimal
    relationship-scoped display projection; `0030` freezes those display fields
    at reservation/re-reservation time, preserves tier identity after deletion,
    and prevents campaigns with reservation history from being physically
    deleted. Full private campaign content remains hidden.
  - Made landing, public campaign detail, and sitemap routes dynamic so
    cancelled content is not retained for an ISR window.
  - Added 14 campaign-boundary integration tests (26 database tests total). The
    pre-fix suite failed all 6 initial exposure tests; the corrected suite also
    covers immutable display snapshots, suspended reservation writes,
    re-reservation, cancellation, campaign deletion, and tier deletion.
  - Applied `0029` and forward remediation `0030` to the documented linked DEV
    project and regenerated types; staging and production were not changed.

## Previous PR — Step 1 / PR 1A profile privacy

- PR/branch: `codex/step-1-profile-privacy`
- Commit: `231b912`
- Date: 2026-08-01
- Summary: Removed anonymous access to complete profile rows; added exact-field
  public founder, relationship supporter-name, and aggregate-only projections;
  migrated consumers; added the local database runner and 12 integration tests;
  applied `0027`/`0028` to DEV only.

## Previous PR — `chore/repository-security` (PR #14)

- Date: 2026-07-31
- Summary: Repository and credential-hygiene baseline. Added `.gitattributes`
  (repo-owned LF policy, binary rules, `.claude/**` export-ignore); normalized
  46 CRLF working-tree files with **zero** index churn; restored all 9 tests
  deleted in `97a6d92`; pinned the package manager; added `scripts/archive.mjs`
  (verified `git archive` export) and gitleaks secret scanning over tree and
  full history; added `format:check` to CI.

### Post-merge corrections (independent review of PR #14, 2026-08-01)

An adversarial read-only review of the merged PR found the engineering sound but
the **evidence record overstated**. Applied on top, no behaviour change:

- **Blocking:** three smoke specs were recorded as PAY-001/PAY-007 evidence.
  Rebuilding with `NEXT_PUBLIC_PAYMENTS_ENABLED=true` and re-running gives
  10/10 pass, so **none of them is PAY-001 evidence** — the two page specs only
  observe the `/login` auth redirect, and the Xazna spec rides the `!cfg.ok`
  arm because credentials are absent. Corrected the Verification and
  orientation-answer claims below and added the caveat inline in
  `tests/e2e/smoke.spec.ts`. The Xazna spec remains valid PAY-007 evidence.
- `.gitleaks.toml`: the DEV project-ref entry was a **global** value allowlist,
  which matches the secret of any finding anywhere — a Supabase pooler URI
  (`postgresql://postgres.<ref>:<password>@…`) embeds that ref and would have
  been silently suppressed. Re-scoped to `[[allowlists]]` with
  `condition = "AND"` + the three paths that legitimately carry it. The blanket
  `^\.env\.example$` path allowlist is likewise now a placeholder-value regex,
  so a real key pasted into that file is still caught.
- `README.md`: replaced the documented `git rm --cached -r . && git reset --hard`
  renormalize recipe with `git add --renormalize .` — the old one silently
  discards uncommitted work.
- `docs/mvp/HOW-TO-USE-CLAUDE-CODE.md`: the new `format:check` gate had prettier
  reformat a ` ```md ` fence, indenting `Transaction:` into the preceding list
  item. Fence changed to ` ```text `.

Those four follow-ups are closed by `chore/phase-0-hygiene-followups` above,
with one exception that turned out to be **not implementable**:

- ~~`npm run archive` does not run in CI~~ — now a step in `secret-scan`.
- ~~no dependency/vulnerability scan~~ — Dependabot added; the _blocking_ audit
  gate stays Phase 7 per `03-engineering-roadmap.md`.
- ~~the runbook does not document the `gitleaks git` permanent-failure trap~~ —
  `docs/PRODUCTION-RUNBOOK.md` §9.2.
- **`ci`, `secret-scan`, `e2e-smoke` cannot be marked required on `main`.**
  Measured, not assumed:

  ```text
  GET /repos/:owner/:repo/branches/main/protection → 403
  GET /repos/:owner/:repo/rulesets                 → 403
  "Upgrade to GitHub Pro or make this repository public to enable this feature."
  ```

  The repository is **private on a free GitHub plan**, where both branch
  protection and rulesets are paid features. This is a billing/visibility
  decision, not an engineering task — see Blockers.

## Database state

- Latest migration: `0031_role_status_enforcement.sql`
- Migration applied locally: Yes; full `0001`–`0031` reset passed with no seed
- Migration applied DEV: Yes; linked project reports local/remote `0001`–`0031` aligned
- Migration applied staging: No
- Migration applied production: No
- Generated types current: Yes; regenerated from the linked DEV schema after `0031`

## Verification

All commands below were executed on branch `codex/step-3-role-enforcement` and
passed. Exit codes were captured explicitly, not inferred from output text.

- Typecheck (`npx tsc --noEmit`): Pass (exit 0)
- Lint (`yarn lint`): Pass (exit 0); emitted only the existing stale
  `baseline-browser-mapping` data notice
- Format check (`yarn format:check`): Pass (exit 0)
- Message check (`yarn check:messages`): Pass (1875 EN keys, uz/ru full parity)
- Unit tests (`yarn test`): Pass — 9 files, 117 tests, including projection
  error handling and bounded lookup batching
- Database tests (`yarn test:db`): Pass — 3 files, 41 tests. The runner reset
  the full `0001`–`0031` chain and stopped the disposable stack afterward.
  Before the fix, 7 of the then-40 adversarial tests failed through missing
  helper functions or reachable role/status/ownership bypasses. The final suite
  covers founders, supporters, non-owners, suspended users, forged admins,
  Storage, KYC, notifications, testimonial ACLs, and real TOTP AAL1/AAL2 flows.
- Linked DEV preflight: Pass — 7 campaigns and 6 reservations; zero campaigns
  owned by a non-founder and zero reservations owned by a non-supporter. The
  dry run listed only `0031` before deployment.
- Linked DEV verification: Pass — founder/supporter helper matrices, own- and
  cross-campaign ownership, ordinary-user admin denial, anonymous helper denial,
  and public testimonial reads all match the intended boundary.
- Linked DEV schema lint (`supabase db lint --linked --schema public`):
  Pass — no schema errors found
- Build (`yarn build`): Pass — 39 static pages generated; landing,
  `/campaigns/[id]`, and `/sitemap.xml` confirmed dynamic
- E2E (`yarn test:e2e`): Pass — 10/10 Playwright smoke specs
- Independent read-only review: Pass — SQL/security, application compatibility,
  and adversarial-test reviews found no P0/P1 issue or reachable write bypass
  within the Step 3 role/status/ownership scope.
  Their fresh-stack testimonial grant finding was corrected and regression-tested.
- Secret scan: Not run locally; gitleaks is not installed. CI must rerun the
  working-tree and history scans on the eventual pull request.
- Branch protection: Not configurable — see Blockers.

## Corrections to `01-current-project-review.md`

The static review was written against a hand-made ZIP, not the Git repository.
Three of its claims did not hold and should not be carried forward:

- **Review #10 ("working tree has all tests deleted")** — understated. The tests
  were **committed** as deleted in `97a6d92`, so they were absent from `HEAD`
  and **CI was red on `main`**: `vitest run` exits 1 with "No test files found".
  All 9 were still valid against current source and were restored unmodified.
- **Review #11 ("~6.5k insertions / 7.5k deletions of lockfile and CRLF churn")**
  — did not exist. The working tree was clean. The real defect was that no
  `.gitattributes` existed and `core.autocrlf=true` was set repo-locally, leaving
  46 files LF-in-index / CRLF-on-disk. That is why `format:check` failed on 32
  files whose only defect was line endings.
- **Review #1 ("archive exposes credentials")** — the _archive_ did; the
  _repository_ never has. No `.env`/`.pem`/`.key` was ever committed
  (`git log --diff-filter=A`), and a gitleaks scan of all 118 commits finds
  nothing. No history rewrite is required — only credential rotation.

## Known launch blockers from review

Still open (Phase 1+):

- legacy pledge writes and RPCs can create false financial data;
- deadlines not enforced consistently in write paths;
- core campaign terms editable after activation;
- campaign create/edit operations are non-transactional.

Closed by this PR:

- ~~incomplete founder/supporter database role enforcement~~ —
  `0031_role_status_enforcement.sql` standardizes active role helpers and closes
  campaign, child, reservation, KYC, notification, admin, and active Storage
  mutation boundaries with ownership checks;
- ~~public access to unpublished campaigns and child records~~ —
  `0029_campaign_visibility.sql` enforces public lifecycle states, owner/admin
  exceptions, inherited child/aggregate visibility, and private tier fields;
  `0030_reservation_display_snapshots.sql` prevents the narrow reservation
  history exception from exposing later private edits;
- ~~public access to private profile columns~~ — `0028_profile_privacy.sql`
  removes anonymous base-table access and exposes only the ADR-003 allowlist;
- ~~sensitive credentials and metadata included in shared archive~~ — `npm run archive`
  now builds from a commit and asserts the manifest against a denylist; CI blocks
  committed secrets. **Rotation of the already-exposed credentials remains open —
  see Blockers.**

## Answers to the orientation open questions

- **Which tests exist in Git HEAD?** None did — 8 vitest units + 1 Playwright
  spec were committed as deleted in `97a6d92`. All are restored and passing.
- **Is `yarn.lock` authoritative?** Yes. It is the only tracked lockfile
  (`yarn lockfile v1`, Yarn Classic). Now pinned via `packageManager` and
  protected by gitignoring competing lockfiles.
- **Is any payment route reachable when `PAYMENTS_ENABLED` is false?** **Not proven
  by the current suite.** Route-level gating is _implemented_ —
  `app/admin/pledges/page.tsx` calls `notFound()`,
  `app/supporter/projects/[id]/checkout/page.tsx` calls `redirect()` before any
  other work, and `app/api/payments/xazna/route.ts` returns 503/`-3` before auth,
  body parsing, or any `createAdminClient()` call. But only the Xazna endpoint has
  a test that comes close, and only for the _unconfigured_ case. Measured: with
  the flag rebuilt to `true`, all 10 smoke specs still pass — no current test can
  detect the flag being flipped on. Authenticated-session coverage needs DB
  fixtures (PR 1D / Phase 7). The database-level proof (revoked grants, dropped
  pledge insert policy) is PR 1D.
- Deployed profile, campaign-visibility, and role/status/ownership migrations
  and their consumers are now audited through PR 1C. Finance shutdown, complete
  Storage linkage/delivery hardening, and lifecycle invariants remain later work.

## Decisions added

ADR-010 records canonical active-role helpers, founder-owned campaign writes,
supporter-owned reservation writes, KYC/admin/AAL2 rules, notification and
Storage mutation boundaries, and the rollout preflight posture.

## Known limitations

- **Deployment is DEV-only.** Staging and production still require the reviewed
  `0027`–`0031` migration chain before these boundaries are live there.
- **Historical backfill uses the best values available at rollout time.** DEV's
  6 existing reservations all belong to active campaigns, so no private edited
  label was frozen there. Before staging/production rollout, audit any existing
  reservation attached to a cancelled or previously edited campaign; original
  terms that were never stored cannot be reconstructed by `0030`.
- **Known public Storage URLs remain directly fetchable.** Database RLS now
  prevents discovering draft/cancelled media URLs through campaign rows and
  `0031` restricts mutations by role/status/owner folder, but the public buckets
  still require object-to-campaign linkage and private-delivery hardening.
- **Legacy finance remains reachable until Step 4.** Pledge/RPC/payment grants,
  status manipulation, and aggregate inflation are intentionally handled by
  `05-disable-legacy-finance.md`; Step 3 did not broaden those paths.
- **KYC metadata does not prove the Storage object exists.** Submission still
  requires a metadata row, but object-existence/provider lifecycle hardening is
  a later KYC/operations concern.
- **Campaign lifecycle and economic-term edits are not solved here.** Direct
  post-submission mutation, transactional create/update, deadline, and complete
  reservation term snapshots remain their dedicated roadmap steps.
- **Immediate takedowns trade cache efficiency for freshness.** Landing,
  campaign detail, and sitemap routes render dynamically until an audited
  on-demand invalidation design replaces that posture.
- **Database tests are local and Docker-backed.** The safe runner refuses hosted
  URLs and recreates only the historical grants needed to make the old exposure
  reproducible on a modern local Supabase stack. A CI database job remains
  Phase 7 work.
- **Secret scanning was not available locally.** The eventual pull request must
  run the existing gitleaks working-tree and history jobs.
- **CI is advisory until branch protection exists.** See Blockers.
- **Dependency scanning remains non-blocking** until the Phase 7 CI work.

## Current task

None — Step 3 / PR 1C role, status, and ownership enforcement is implemented,
deployed to DEV, and verified. Step 4 must start only when explicitly requested.

## Next task

```text
docs/mvp/prompts/05-disable-legacy-finance.md
```

PR 1D — disable legacy finance: make the reservation MVP incapable of creating
unverified pledge/transaction data or initiating a live payment flow.

## Blockers

**Credential rotation — owner action, outside source control.** Required because
`.env.local` left the trusted channel inside a hand-made ZIP. Git history is
clean, so no history rewrite is needed.

- `SUPABASE_SERVICE_ROLE_KEY` — **rotate**. Bypasses all RLS; highest severity.
- `SUPABASE_DB_PASSWORD` — **rotate**. Direct Postgres access.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public by design; only rotates via JWT-secret
  rotation, which invalidates every live session. Not recommended pre-launch.
- `.vercel/project.json` `projectId`/`orgId` — identifiers, not credentials. No action.
- Xazna / Resend / PostHog / Sentry — were **not** present in `.env.local`. Nothing exposed.

After rotating: update `.env.local`, redeploy Vercel (env changes require a
redeploy), and re-run `node --env-file=.env.local scripts/verify-reservations.mjs`.
Procedure and blast-radius table: `docs/PRODUCTION-RUNBOOK.md` §9.

This blocker does not prevent Phase 1 work from continuing.

**Branch protection unavailable — owner decision, outside source control.**
`main` cannot require the `ci` / `secret-scan` / `e2e-smoke` checks: the
repository is private on a free GitHub plan, and both the branch-protection and
rulesets APIs answer `403 "Upgrade to GitHub Pro or make this repository
public"`. Until this is resolved, **every CI gate in this program is advisory —
a red build can be merged.** Launch-checklist §12 ("`main` is protected by
required checks") stays unchecked.

Two unlock paths:

- **GitHub Pro** (~$4/user/month) — keeps the repository private.
- **Make the repository public** — free, but not before Phase 1. Profile,
  campaign-visibility, and role/ownership holes are now closed, but the review
  still documents live finance and lifecycle write paths that later Phase 1
  tasks must remove before repository visibility is reconsidered.

Recommended: Pro now, or accept advisory-only CI until Phase 1 closes the
authorization holes and then reconsider going public.

This blocker does not prevent Phase 1 work from continuing.

## Required status update format after each PR

```md
## Latest completed PR

- PR/branch:
- Commit:
- Date:
- Summary:

## Database state

- Latest migration:
- Migration applied locally:
- Migration applied staging:
- Generated types current: Yes/No

## Verification

- Typecheck:
- Lint:
- Format check:
- Message check:
- Unit tests:
- Database tests:
- Build:
- E2E:

## Decisions added

- ADR identifiers or None

## Known limitations

- ...

## Current task

- ...

## Next task

- ...

## Blockers

- ...
```

## Rules

- Keep only one implementation task marked current.
- Do not mark checks as passed unless executed.
- Keep blockers explicit.
- Update the latest migration after every schema PR.
- Link decisions rather than repeating long rationale.
