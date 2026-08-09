# Add this block to the existing CLAUDE.md

Do not delete or replace the current project guidance. Add this section near the top, after the project overview.

```md
## Reservation MVP execution program

The current delivery objective is a secure reservation-based MVP. Real payment collection remains disabled until a separate payment-readiness program is approved.

Before architecture, database, authorization, campaign lifecycle, reservation, payment, KYC, or launch work, read:

@docs/mvp/00-mvp-objective.md
@docs/mvp/02-mvp-scope.md
@docs/mvp/04-security-invariants.md
@docs/mvp/STATUS.md
@docs/mvp/DECISIONS.md

For larger work, also read:

@docs/mvp/01-current-project-review.md
@docs/mvp/03-engineering-roadmap.md
@docs/mvp/05-testing-strategy.md
@docs/mvp/06-launch-checklist.md

### MVP execution rules

- Work on one bounded pull request at a time.
- Verify review findings against the current repository before editing.
- PostgreSQL/RLS/RPCs are the final authorization boundary.
- Never solve authorization only with frontend redirects.
- Do not modify historical migrations; add corrective migrations.
- Keep real payments and legacy pledge writes disabled for the reservation MVP.
- Do not let browser code choose financial status, captured amounts, transaction references, or settlement state.
- Every security-sensitive rule requires automated database coverage.
- Do not continue into the next roadmap item after completing the requested task.
- Do not claim a check passed unless it was executed successfully.
- Update docs/mvp/STATUS.md after each completed PR.
- Record architectural decisions in docs/mvp/DECISIONS.md.
```

Claude Code supports importing Markdown files from `CLAUDE.md`, so the detailed documents remain maintainable without turning the root instruction file into an unmanageable wall of text.
