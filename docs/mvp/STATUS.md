# 1Fund MVP Implementation Status

This file is the handoff point between Claude Code/Codex sessions. Update it in every completed implementation PR.

## Program state

- Current program: Reservation MVP hardening
- Current phase: Phase 0 complete → Phase 1 (Authorization and database security) not started
- Current review date: 2026-07-31
- Latest existing migration observed: `0027_view_security_invoker.sql`
- Payment posture: Disabled for MVP
- Repository state: sanitized; verification baseline restored and green

## Latest completed PR

- PR/branch: `chore/repository-security`
- Commit: see branch tip (Phase 0 implementation + this status update)
- Date: 2026-07-31
- Summary: Repository and credential-hygiene baseline. Added `.gitattributes`
  (repo-owned LF policy, binary rules, `.claude/**` export-ignore); normalized
  46 CRLF working-tree files with **zero** index churn; restored all 9 tests
  deleted in `97a6d92`; pinned the package manager; added `scripts/archive.mjs`
  (verified `git archive` export) and gitleaks secret scanning over tree and
  full history; added `format:check` to CI.

## Database state

- Latest migration: `0027_view_security_invoker.sql` (unchanged — this PR adds no SQL)
- Migration applied locally: N/A (no new migration)
- Migration applied staging: N/A (no new migration)
- Generated types current: Yes (`types/database.types.ts` untouched)

## Verification

All commands below were executed on this branch and passed.

- Typecheck (`npx tsc --noEmit`): Pass
- Lint (`npm run lint`): Pass
- Format check (`npm run format:check`): Pass — **was failing on 32 files before this PR**
- Message check (`npm run check:messages`): Pass (1875 EN keys, uz/ru full parity)
- Unit tests (`npm test`): Pass — 8 files, 113 tests. **Was exiting 1 ("No test files found") before this PR.**
- Database tests: Not run — none exist yet (Phase 1/7 scope)
- Build (`npm run build`): Pass
- E2E (`npm run test:e2e`): Pass — 10/10 Playwright smoke specs, including the three payments-off gating specs (PAY-001 / PAY-007 evidence)
- Secret scan (gitleaks 8.28.0, tree + all 118 commits of history): Pass — 0 findings in tracked content
- Archive (`npm run archive`): Pass — manifest verified against the sensitive-path denylist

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

- public access to private profile columns;
- public access to unpublished campaigns and child records;
- incomplete founder/supporter database role enforcement;
- legacy pledge writes and RPCs can create false financial data;
- deadlines not enforced consistently in write paths;
- core campaign terms editable after activation;
- campaign create/edit operations are non-transactional.

Closed by this PR:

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
- **Is any payment route reachable when `PAYMENTS_ENABLED` is false?** No — three
  restored smoke specs assert `/admin/pledges`, the Xazna merchant API, and the
  supporter checkout route all refuse. (UI/route level only; the database-level
  proof is PR 1D.)
- Remaining questions (deployed migrations, `profiles` query dependencies,
  public view dependencies, storage buckets in active flows, runbook freshness)
  are Phase 1 scope and are **not** answered by this PR.

## Current task

None — Phase 0 is complete.

## Next task

```text
docs/mvp/prompts/02-profile-privacy.md
```

PR 1A — profile privacy: remove unconditional public SELECT on `profiles`, add a
narrow `public_profiles` projection, owner-only full access, admin access via the
existing `is_admin()` boundary (ADR-003). Adds the first corrective migration
(`0028_*`) and the first database integration tests.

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

This blocker does not prevent Phase 1 work from starting.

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
