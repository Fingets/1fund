# How to Execute the 1Fund MVP Roadmap with Claude Code

## 1. Core rule

Do not send Claude Code the entire engineering roadmap and ask it to implement everything.

Use the repository documents as persistent context, then assign one bounded pull request per coding session.

The safest execution unit is:

```text
one branch/worktree
+ one implementation prompt
+ one coherent trust boundary
+ required tests
+ one independent review
+ one merge decision
```

## 2. Install the operating pack

Copy this package into the repository root.

Preserve the existing `CLAUDE.md`, which contains valuable project-specific guidance. Add the import block in `CLAUDE-MVP-IMPORT.md` to it.

Commit the documentation and agent files separately before application changes:

```bash
git checkout -b docs/mvp-execution-pack
git add CLAUDE.md docs/mvp .claude/agents
git commit -m "docs: add reservation MVP execution program"
```

Review and merge this documentation-only change first.

## 3. Clean the local starting point

Before each implementation task:

```bash
git checkout main
git pull --ff-only
git status
```

The working tree should be clean. Do not let Claude begin a security migration on top of unrelated uncommitted changes.

## 4. Run the orientation session

Start from the repository root in plan mode:

```bash
claude --permission-mode plan
```

Paste the complete contents of:

```text
docs/mvp/prompts/00-orientation.md
```

The orientation session is read-only. Its job is to verify the report against the current repository and identify exact files, policies, functions, dependencies, and the first PR scope.

Do not authorize edits during orientation.

When the report is complete:

1. check whether it found contradictions with the static review;
2. correct the roadmap documents when the repository has changed;
3. update `STATUS.md` with the confirmed starting point;
4. end the session.

Start a new session for implementation.

## 5. One session per PR

For each prompt in `docs/mvp/prompts/`:

1. create a dedicated branch or worktree;
2. start a fresh Claude Code session;
3. begin in plan mode;
4. paste the task prompt;
5. review the proposed plan and file list;
6. allow edits only after the plan matches the scope;
7. make Claude run required verification;
8. run an independent review;
9. inspect the diff yourself;
10. merge only after acceptance criteria are met.

Do not continue the same session into the next roadmap prompt.

## 6. Using a normal branch

Use a normal branch when only one coding session is active:

```bash
git checkout main
git pull --ff-only
git checkout -b security/profile-privacy
claude --permission-mode plan
```

Paste `docs/mvp/prompts/02-profile-privacy.md`.

After plan approval, switch Claude from plan mode to an editing mode through the Claude Code interface, or restart in the appropriate mode according to your permission policy.

## 7. Using worktrees for parallel sessions

Use worktrees only for independent tasks that do not edit overlapping files or depend on an unmerged schema contract.

Claude Code supports isolated worktree sessions. Example:

```bash
claude --worktree profile-audit
```

A disciplined manual alternative is:

```bash
git worktree add ../1fund-profile-privacy -b security/profile-privacy main
git worktree add ../1fund-test-planning -b test/profile-privacy-plan main
```

Run a separate Claude session inside each worktree.

### Safe parallel work

- read-only database policy audit;
- frontend dependency audit;
- test-case design;
- copy/i18n audit;
- accessibility audit;
- independent final review.

### Unsafe parallel work

Do not let different agents simultaneously:

- create or edit the same migration;
- define competing RPC contracts;
- regenerate the same database type file;
- modify the same shared auth utility;
- modify the same package lockfile;
- change shared form primitives;
- update the same message catalog keys;
- assume different versions of an unmerged database schema.

## 8. Use subagents for parallel investigation, not uncontrolled parallel writes

The supplied `.claude/agents/` files define focused read-only investigators.

In the main session, ask:

```text
Use the database-security-auditor, frontend-impact-auditor, and test-planner
subagents in parallel. Do not edit files. Return one synthesized plan with
conflicts and dependencies resolved.
```

This keeps verbose exploration outside the main context and gives the lead session concise findings.

For security work, use one lead writer after the investigation returns. Multiple subagents should not independently write competing migrations.

## 9. Freeze contracts before parallel implementation

Before backend and frontend work proceed in parallel, record the contract:

- RPC name;
- input type;
- output type;
- error codes;
- role requirements;
- ownership checks;
- lifecycle conditions;
- migration number;
- generated type impact.

Record durable decisions in `DECISIONS.md`.

Example contract:

```text
RPC: create_campaign_v1(payload jsonb)
Caller: active founder
Success: { campaign_id, slug, status, version }
Errors:
  - forbidden
  - account_suspended
  - invalid_payload
  - slug_conflict
  - feature_unavailable
Transaction: campaign + rewards + milestones + team + audit
```

Only then can one worktree implement the RPC while another prepares frontend integration against the approved contract.

## 10. Required implementation-session sequence

### Step A — Ask for investigation first

The prompt already instructs Claude to inspect before editing. Require a response containing:

- current behavior;
- relevant files;
- relevant database objects;
- expected files to change;
- migration strategy;
- test plan;
- risks;
- explicit out-of-scope work.

### Step B — Review the plan

Reject the plan when it:

- edits historical migrations;
- solves authorization only in React/Next.js;
- bundles multiple roadmap phases;
- removes tests rather than fixing them;
- introduces payment work during the reservation MVP;
- modifies unrelated UI or formatting;
- lacks negative authorization tests;
- relies on best-effort rollback for multi-table data.

### Step C — Permit implementation

Once the plan is accepted, tell Claude:

```text
Proceed with the approved plan. Keep the scope bounded. Stop and report if the
repository contradicts an assumption that changes the security contract.
```

### Step D — Require verification

At the end, tell Claude:

```text
Run all verification required by the task. Do not claim unexecuted checks
passed. Inspect the complete diff, update STATUS.md and DECISIONS.md where
needed, and provide the required final report. Do not start the next task.
```

### Step E — Independent review

Start a fresh read-only session in the same worktree:

```bash
claude --permission-mode plan
```

Paste `docs/mvp/prompts/99-independent-review.md` and point it to the branch/diff.

Do not ask the original implementing session to be its only reviewer.

### Step F — Human merge check

At minimum, inspect:

```bash
git status
git diff --stat main...HEAD
git diff main...HEAD
```

For schema work, also inspect:

- migration order;
- grants and revocations;
- RLS policy command (`select`, `insert`, `update`, `delete`);
- `using` versus `with check`;
- `SECURITY DEFINER` search path;
- function execution grants;
- generated types;
- negative tests.

## 11. Session boundaries

### Continue the same session when

- fixing a test caused by the current PR;
- answering questions about the current implementation;
- refining the current plan;
- reviewing the current diff;
- completing missing documentation for the current PR.

### Start a new session when

- the PR is merged;
- the next task uses a new migration or trust boundary;
- the database contract changes;
- the session accumulated unrelated context;
- you want an independent review;
- you switch from authorization to campaign lifecycle or frontend workflow work.

## 12. Exact first execution order

### Session 0 — Orientation

Prompt: `00-orientation.md`

No application edits.

### Session 1 — Repository security

Prompt: `01-repository-security.md`

Merge before database work.

### Session 2 — Profile privacy

Prompt: `02-profile-privacy.md`

### Session 3 — Campaign visibility

Prompt: `03-campaign-visibility.md`

### Session 4 — Role enforcement

Prompt: `04-role-enforcement.md`

### Session 5 — Legacy finance shutdown

Prompt: `05-disable-legacy-finance.md`

### Session 6 — Storage hardening

Prompt: `06-storage-hardening.md`

At this point, run a Phase 1 security review and full authorization suite before campaign-domain work.

### Session 7 — Transactional campaign creation

Prompt: `07-transactional-campaign-create.md`

### Session 8 — Transactional campaign update

Prompt: `08-transactional-campaign-update.md`

### Session 9 — Deadline and lifecycle

Prompt: `09-deadline-and-lifecycle.md`

### Session 10 — Reservation hardening

Prompt: `10-reservation-hardening.md`

### Session 11 — Server route protection

Prompt: `11-server-route-protection.md`

### Sessions 12–14 — Frontend and quality

Prompts:

- `12-critical-frontend-workflows.md`
- `13-reliability-accessibility.md`
- `14-testing-ci-operations.md`

Split prompt 12 into founder, supporter, and admin PRs when the diff would be large.

## 13. How to react when Claude finds additional problems

Do not automatically let the current PR expand.

Tell Claude to classify the finding:

- required for current acceptance criteria;
- independent security blocker;
- dependent future task;
- unrelated cleanup.

For independent findings:

1. record them in `STATUS.md`;
2. add a backlog item;
3. keep the current PR focused;
4. create a new prompt/session later.

Expand the current task only when not fixing the new issue would leave the requested change unsafe or internally inconsistent.

## 14. How to use Codex alongside Claude Code

Use the same repository documents and one-task prompts.

A useful split is:

- Claude Code: primary implementation in a bounded worktree;
- Codex: independent security/diff review, tests, or an alternative plan;
- human: contract approval and merge decision.

Do not allow both tools to edit the same branch simultaneously.

## 15. Completion rule

A task is complete only when:

- requested behavior is implemented;
- database authorization and integrity are correct;
- required tests exist;
- executed checks are reported honestly;
- diff contains no unrelated changes;
- `STATUS.md` is current;
- important decisions are recorded;
- independent review has no unresolved blocking finding.
