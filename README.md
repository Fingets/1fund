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
