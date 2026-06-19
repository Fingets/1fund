-- ════════════════════════════════════════════════════════════════════════════
-- Project-page redesign — honest "Риски и сложности" section
--
-- Kickstarter-style risks disclosure: a short, founder-written note on what could
-- delay delivery. Free text, optional (nullable) — the section is hidden when
-- empty. Readable by anyone via the existing campaigns_read (using(true)) policy;
-- writable only by the owner via campaigns_write. The create/edit wizard captures
-- it; the supporter + public project pages render it.
-- ════════════════════════════════════════════════════════════════════════════

alter table campaigns
  add column if not exists risks text;
