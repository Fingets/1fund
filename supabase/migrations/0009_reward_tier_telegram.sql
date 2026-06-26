-- Reward tiers gain an optional private Telegram group/channel invite link.
-- Founders paste it when creating/editing a tier; backers of that tier see a
-- "Join Telegram Group" link on their My Rewards card. Nullable — not every
-- tier has a group. The tiers_write RLS policy (0001) already covers it.
alter table reward_tiers
  add column if not exists telegram_link text;
