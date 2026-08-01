# 1Fund MVP Implementation Status

This file is the handoff point between Claude Code/Codex sessions. Update it in every completed implementation PR.

## Program state

- Current program: Reservation MVP hardening
- Current phase: Phase 0 complete (follow-ups closed) → Phase 1 (Authorization and database security) not started
- Current review date: 2026-08-01
- Latest existing migration observed: `0027_view_security_invoker.sql`
- Payment posture: Disabled for MVP
- Repository state: sanitized; verification baseline restored and green

## Latest completed PR

- PR/branch: `chore/phase-0-hygiene-followups`
- Commit: see branch tip
- Date: 2026-08-01
- Summary: Closes the four follow-ups left open by PR #14. No product,
  schema, or RLS change.
  - **Archive denylist now runs in CI.** `node scripts/archive.mjs` was added
    to the `secret-scan` job. gitleaks catches a secret by its _value_; the
    archive manifest catches a sensitive _path_ (`.env*`, `.vercel/`,
    `.claude/`, `*.pem`, `*.key`, `.temp/`, build output). A committed
    `.vercel/project.json` passed both gitleaks scans and now fails the build.
    Placed in `secret-scan` rather than `ci` because `archive.mjs` imports only
    `node:*` builtins and needs no `yarn install`.
  - **Line-ending drift had already recurred.** `npm run format:check` was
    failing locally on `docs/MVP-ROADMAP.md` (committed in `629121a`) and the
    untracked `docs/IPLEMENTATION-PLAN.md`. Both were `i/lf w/crlf` — LF in the
    index, CRLF on disk — so **CI was green and `git diff` was empty**; only
    Prettier saw it. Repaired with `npx prettier --write`, which produced
    **zero git diff** on the tracked file. Documented in `README.md` as the
    working-tree counterpart to `git add --renormalize`.
  - **Credential-exposure runbook added** (`docs/PRODUCTION-RUNBOOK.md` §9):
    standing rotation list with blast radius, the `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    trap (rotating it means rotating the JWT secret, invalidating every live
    session), and the secret-in-history procedure — rotate first, then
    fingerprint-allowlist, never a global value allowlist and never disabling
    the job.
  - **Dependabot configured** (`.github/dependabot.yml`): weekly npm + monthly
    github-actions updates, grouped, with framework majors ignored. Deliberately
    non-blocking — see Known limitations.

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

- Latest migration: `0027_view_security_invoker.sql` (unchanged — this PR adds no SQL)
- Migration applied locally: N/A (no new migration)
- Migration applied staging: N/A (no new migration)
- Generated types current: Yes (`types/database.types.ts` untouched)

## Verification

All commands below were executed on branch `chore/phase-0-hygiene-followups`
and passed. Exit codes were captured explicitly, not inferred from output text.

- Typecheck (`npx tsc --noEmit`): Pass (exit 0)
- Lint (`npm run lint`): Pass (exit 0)
- Format check (`npm run format:check`): Pass — **was failing on 2 files at the
  start of this PR** (`docs/MVP-ROADMAP.md`, untracked
  `docs/IPLEMENTATION-PLAN.md`), both CRLF-on-disk only
- Message check (`npm run check:messages`): Pass (1875 EN keys, uz/ru full parity)
- Unit tests (`npm test`): Pass — 8 files, 113 tests
- Database tests: Not run — none exist yet (Phase 1/7 scope)
- Build (`npm run build`): Pass (with the CI dummy public Supabase env)
- Workflow YAML: Pass — `.github/workflows/ci.yml` and `.github/dependabot.yml`
  both parse (`js-yaml`); `secret-scan` resolves to 5 steps ending in
  `Verify archive manifest`
- Archive step, as CI will run it (`node scripts/archive.mjs`): Pass — 661
  entries, 0 denylist matches. Also confirms `.gitattributes` `export-ignore`
  works: 662 files are tracked at HEAD and exactly one, `.claude/settings.json`,
  is excluded. Had export-ignore silently matched nothing (the documented
  gitattributes-vs-gitignore pattern trap), that file would have shipped **and**
  tripped the `^\.claude\/` denylist — so this run is positive evidence for both
  mechanisms at once.
- E2E (`npm run test:e2e`): Pass — 10/10 Playwright smoke specs. **Evidence
  caveat, measured not assumed:** rebuilding with `NEXT_PUBLIC_PAYMENTS_ENABLED=true`
  and re-running gives **10/10 pass again**. None of the three "payments-off"
  specs can fail when the flag is on, so **none of them is PAY-001 evidence**:
  - `/admin/pledges` and supporter-checkout assert the unauthenticated auth
    redirect only — `utils/supabase/middleware.ts` bounces both paths to `/login`
    whichever way the flag is set, before the page's `notFound()`/`redirect()`
    is ever reached.
  - the Xazna spec passes with the flag on because `XAZNA_*` credentials are
    absent, so it exercises the `!cfg.ok` arm of the same early return. It is
    genuine **PAY-007** "unconfigured endpoint fails safely" evidence, but it
    does not isolate the flag either.

  Isolating the flag needs authenticated fixtures (PR 1D / Phase 7).

- Secret scan: **Not re-run locally on this branch** — gitleaks is not installed
  on the dev machine (`gitleaks: command not found`). The evidence carried
  forward is the GitHub Actions `secret-scan` job, which passed on `main` at
  `629121a` (run 30681702541: `ci: success`, `secret-scan: success`,
  `e2e-smoke: success`) over the working tree and the full history. This branch
  adds no source files, only YAML and Markdown, and CI re-runs both scans on the
  pull request.
- Branch protection: **Not configurable** — see Blockers.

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
- Remaining questions (deployed migrations, `profiles` query dependencies,
  public view dependencies, storage buckets in active flows, runbook freshness)
  are Phase 1 scope and are **not** answered by this PR.

## Decisions added

None. No ADR was required — every change here implements an already-accepted
decision (ADR-007 immutability of history is untouched; no new architectural
boundary was introduced).

## Known limitations

- **Dependency scanning is non-blocking.** `.github/dependabot.yml` opens update
  PRs; nothing fails a build on a published advisory. That is deliberate — a
  blocking `yarn audit` turns any new transitive advisory with no available fix
  into an overnight block on unrelated PRs, and the predictable response is to
  disable the gate. The blocking gate belongs to Phase 7 alongside the rest of
  the CI completion work. **Dependabot _alerts_ are a repository setting, not a
  file** — enable "Dependabot alerts" and "Dependabot security updates" under
  Settings → Code security (free on private repos); this file alone does not
  turn on the vulnerability feed.
- **CI is advisory until branch protection exists.** See Blockers.
- **The archive CI step proves absence of sensitive _paths_, not of sensitive
  _content_.** A secret pasted into a normal source file is gitleaks' job, not
  the manifest's. The two gates are complementary and neither subsumes the
  other.
- **Working-tree CRLF drift can recur.** `.gitattributes` governs what git
  writes; a generator writing CRLF directly still bypasses it. The repair is now
  documented in `README.md`, but nothing prevents it. A pre-commit hook would,
  and was not added here — out of Phase 0 scope and it would need to survive
  Windows/Git Bash.

## Current task

None — Phase 0 is complete, including the follow-ups opened by the PR #14
review. The one item that could not be completed (branch protection) is
recorded under Blockers as an owner decision, not deferred silently.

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
Procedure and blast-radius table: `docs/PRODUCTION-RUNBOOK.md` §9.

This blocker does not prevent Phase 1 work from starting.

**Branch protection unavailable — owner decision, outside source control.**
`main` cannot require the `ci` / `secret-scan` / `e2e-smoke` checks: the
repository is private on a free GitHub plan, and both the branch-protection and
rulesets APIs answer `403 "Upgrade to GitHub Pro or make this repository
public"`. Until this is resolved, **every CI gate in this program is advisory —
a red build can be merged.** Launch-checklist §12 ("`main` is protected by
required checks") stays unchecked.

Two unlock paths:

- **GitHub Pro** (~$4/user/month) — keeps the repository private.
- **Make the repository public** — free, but not before Phase 1. The review in
  `01-current-project-review.md` documents live, unfixed authorization holes
  (anonymous SELECT on all `profiles` columns; anonymous reads of draft and
  submitted campaigns). Publishing the repository today publishes the exact
  queries needed to exploit them against the live Supabase project.

Recommended: Pro now, or accept advisory-only CI until Phase 1 closes the
authorization holes and then reconsider going public.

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
