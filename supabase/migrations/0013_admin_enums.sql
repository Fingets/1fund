-- ════════════════════════════════════════════════════════════════════════════
-- Admin dashboard (A1) — enum values ONLY
--
-- Postgres allows ALTER TYPE ... ADD VALUE inside a transaction (PG 12+), but
-- the new value cannot be USED until that transaction commits — and `supabase
-- db push` wraps each migration file in its own transaction. So every enum
-- addition the admin feature needs lives alone in this file; everything that
-- references the values starts in 0013.
--
-- All the notification types the admin phases will emit are front-loaded here
-- so no later migration needs another enum file:
--   kyc_update      — KYC decision notice to the user (A2)
--   campaign_status — owner notice on an admin campaign-status change (A3)
--   announcement    — platform broadcast to an audience (A6)
--
-- Enum values are irreversible in Postgres (can't DROP VALUE) — accepted, same
-- precedent as the orphaned 'new_message' left behind by 0010.
-- ════════════════════════════════════════════════════════════════════════════

alter type user_role         add value if not exists 'admin';

alter type notification_type add value if not exists 'kyc_update';
alter type notification_type add value if not exists 'campaign_status';
alter type notification_type add value if not exists 'announcement';
