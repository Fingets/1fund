-- ════════════════════════════════════════════════════════════════════════════
-- Project-page redesign — "Самый популярный" reward tier
--
-- The reward-tiers section highlights one tier with a «Самый популярный» badge to
-- steer supporters toward the recommended pledge. There is no derived signal for
-- this (slots_taken would change the badge as pledges land), so it's a founder-set
-- flag. A partial unique index enforces at most one popular tier per campaign.
-- ════════════════════════════════════════════════════════════════════════════

alter table reward_tiers
  add column if not exists is_popular boolean not null default false;

-- At most one popular tier per campaign.
create unique index if not exists reward_tiers_one_popular_per_campaign
  on reward_tiers (campaign_id)
  where is_popular;
