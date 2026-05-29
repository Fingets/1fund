-- Project detail fields needed by the founder (and later investor) detail
-- pages. These are real founder-pitch content that belongs in the DB, not
-- computed values — the detail-page migration (Phase 1.3b) surfaced them as
-- the only genuine schema gaps.

-- Narrative pitch sections shown on the project overview tab.
alter table public.projects
  add column if not exists problem text,
  add column if not exists solution text,
  add column if not exists mission text,
  add column if not exists vision text;

-- Milestone progress bar (0-100). The existing `status` enum tracks state;
-- `completion_percent` tracks granular progress for the UI bar.
alter table public.milestones
  add column if not exists completion_percent smallint
    check (completion_percent is null
      or (completion_percent >= 0 and completion_percent <= 100));
