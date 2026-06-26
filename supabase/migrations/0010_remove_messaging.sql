-- Remove the in-app messaging feature (replaced by per-reward Telegram groups).
-- Dropping the tables cascades their RLS policies (conv_read / msg_read /
-- msg_send from 0001, conv_insert / msg_update from 0003) and the
-- conversations updated_at trigger. The notification_type enum keeps its
-- 'new_message' value — Postgres can't drop an enum value in place — but it is
-- no longer emitted (seed + app code stop producing it).
drop table if exists messages cascade;
drop table if exists conversations cascade;
