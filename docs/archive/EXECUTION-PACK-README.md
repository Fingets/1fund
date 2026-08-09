# 1Fund Claude Code MVP Execution Pack

This package turns the 1Fund project review and MVP roadmap into a repository-based operating system for Claude Code, Codex, or another coding agent.

It is designed to prevent the two most common failures in large agent-driven refactors:

1. asking one session to implement the entire roadmap;
2. allowing several agents to modify overlapping security-sensitive files at the same time.

## What is included

- populated MVP product and engineering documents;
- non-negotiable security invariants;
- a complete testing strategy;
- launch gates;
- an architectural decision log;
- a living implementation status file;
- ready-to-paste prompts for orientation, implementation, and independent review;
- project-level Claude Code subagents for read-only investigation;
- exact instructions for using sessions, subagents, and Git worktrees.

## Installation

Copy the contents of this package into the root of the 1Fund repository.

Do not replace the existing `CLAUDE.md`. It already contains valuable project-specific architecture, commands, i18n rules, and Supabase conventions. Instead, add the import block from `CLAUDE-MVP-IMPORT.md` near the top of the existing `CLAUDE.md`.

The resulting structure should include:

```text
CLAUDE.md
AGENTS.md
.claude/
  agents/
    database-security-auditor.md
    frontend-impact-auditor.md
    test-planner.md
    final-security-reviewer.md
docs/
  mvp/
    00-mvp-objective.md
    01-current-project-review.md
    02-mvp-scope.md
    03-engineering-roadmap.md
    04-security-invariants.md
    05-testing-strategy.md
    06-launch-checklist.md
    DECISIONS.md
    STATUS.md
    HOW-TO-USE-CLAUDE-CODE.md
    prompts/
      00-orientation.md
      01-repository-security.md
      02-profile-privacy.md
      03-campaign-visibility.md
      04-role-enforcement.md
      05-disable-legacy-finance.md
      06-storage-hardening.md
      07-transactional-campaign-create.md
      08-transactional-campaign-update.md
      09-deadline-and-lifecycle.md
      10-reservation-hardening.md
      11-server-route-protection.md
      12-critical-frontend-workflows.md
      13-reliability-accessibility.md
      14-testing-ci-operations.md
      90-pr-task-template.md
      99-independent-review.md
```

## First use

1. Commit or stash all current work.
2. Copy this pack into the repository.
3. Add the imports from `CLAUDE-MVP-IMPORT.md` to the existing `CLAUDE.md`.
4. Commit the documentation pack separately.
5. Start Claude Code in plan mode from the repository root.
6. Paste `docs/mvp/prompts/00-orientation.md`.
7. Review the orientation report before permitting implementation.
8. Execute one implementation prompt per branch or worktree.

Read `docs/mvp/HOW-TO-USE-CLAUDE-CODE.md` for the complete process.

## Repository hygiene

### Package manager

**`yarn.lock` (Yarn Classic 1.x) is the authoritative lockfile.** `package.json`
pins `"packageManager": "yarn@1.22.22"`, so Corepack resolves the same version
locally and in CI.

```bash
yarn install --frozen-lockfile   # the only sanctioned install command
```

The `npm run <script>` entries are runner-agnostic and safe to invoke with any
client — but **never run `npm install` or `pnpm install`**, which would generate
a competing lockfile and fork dependency resolution. `package-lock.json`,
`pnpm-lock.yaml`, and `bun.lockb` are gitignored to make that mistake loud.

### Line endings

`.gitattributes` sets `* text=auto eol=lf`, so line endings are a property of
the repository rather than of each developer's `core.autocrlf`. If you cloned
before that file existed, reset your local override once:

```bash
git config core.autocrlf false
git add --renormalize .   # re-stages every text file under the LF policy
```

`--renormalize` rewrites line endings through the index without touching your
uncommitted content. Do **not** use the `git rm --cached -r . && git reset --hard`
recipe found in older notes — `reset --hard` silently discards work in progress.

`npm run format:check` runs in CI and will fail on CRLF.

**If `format:check` fails locally but CI is green**, the file is LF in the index
and CRLF only in your working tree — an editor or generator wrote CRLF directly,
bypassing git. `git diff` shows nothing (git normalizes on read), so the drift is
invisible until Prettier trips over it. Confirm and repair:

```bash
git ls-files --eol | grep w/crlf   # lists the drifted files
npm run format                     # Prettier writes LF (its endOfLine default)
```

This is the working-tree counterpart to `--renormalize` above, which only fixes
the index. Repairing a file that was already LF in the index produces **no git
diff** — expect `git status` to briefly report it as modified anyway, which is a
stale stat cache that `git add <file>` clears.

### Distributing source

Never hand-zip the project folder — that is how `.env.local`, `.git/`,
`.vercel/`, and `supabase/.temp/` escaped in an earlier review archive.

```bash
npm run archive          # -> dist/1fund-<sha>.zip
```

`scripts/archive.mjs` builds from a commit via `git archive`, so untracked and
gitignored files cannot be included, and it additionally asserts the resulting
manifest against a denylist of sensitive paths before writing anything. It
refuses to run on a dirty tree unless given `--allow-dirty`.

### Secret scanning

CI runs [gitleaks](https://github.com/gitleaks/gitleaks) (pinned binary) against
both the working tree and the full commit history. To reproduce locally, install
gitleaks and run:

```bash
gitleaks git . --config .gitleaks.toml --redact   # history
gitleaks dir . --config .gitleaks.toml --redact   # working tree
```

The `dir` scan reports your real `.env.local` if you have one. That is expected
and correct — the file is gitignored, so CI never sees it. Findings in any
_tracked_ file are real and must be fixed, not allowlisted.
