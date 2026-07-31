# Independent security and data-integrity review

You are an adversarial senior reviewer. This is a read-only review. Do not modify files.

Read:

- `CLAUDE.md`
- `docs/mvp/04-security-invariants.md`
- `docs/mvp/05-testing-strategy.md`
- `docs/mvp/STATUS.md`
- the task prompt used for this PR;
- the complete diff from the merge base.

Review the actual implementation, not only the PR summary.

## Look specifically for

- anonymous/private-data exposure;
- wrong-role or suspended-account bypass;
- owner/non-owner mistakes;
- unsafe grants or missing revocations;
- incorrect `using` versus `with check` policies;
- `SECURITY DEFINER` search-path or qualification problems;
- views that accidentally bypass intended caller security;
- direct table paths that bypass an RPC;
- frontend-only authorization;
- service-role imports in browser-compatible code;
- partial transaction or rollback failure;
- concurrency/lost-update risk;
- deadline/timezone inconsistencies;
- client-controlled financial fields;
- storage path or object-ownership bypass;
- missing negative tests;
- tests that pass without exercising the real database identity;
- stale generated types;
- misleading reservation/payment language;
- unrelated changes that increase review risk.

## Required output

### Blocking findings

For each finding provide:

- severity;
- invariant violated;
- exact file/object/line or function;
- exploit or failure path;
- required remediation;
- missing test.

### Non-blocking findings

List maintainability, clarity, performance, or follow-up issues separately.

### Verification assessment

- checks reported by implementation;
- evidence visible in repository;
- gaps or unverified claims.

### Verdict

Choose one:

- Approve
- Approve with non-blocking follow-ups
- Changes required

Do not approve when a security invariant lacks implementation or meaningful negative coverage.
