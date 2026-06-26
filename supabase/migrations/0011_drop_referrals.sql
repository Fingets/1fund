-- 0011_drop_referrals.sql
-- Remove the referrals feature entirely (supporter referral links + 1% pledge
-- credit). The product no longer surfaces referrals, so drop the table, its
-- enum, and the two derived columns it added to profiles. Reversible by
-- re-applying the referrals DDL from 0001 if the feature ever returns.
--
-- Apply with:  npx supabase db push   (then: npm run gen:types)

-- The referrals table takes its index, updated_at trigger, and the
-- referrals_read RLS policy down with it.
drop table if exists referrals;

-- Enum was only used by referrals.status.
drop type if exists referral_status;

-- The supporter referral code + accrued credit lived on profiles; remove both.
alter table profiles
  drop column if exists referral_code,
  drop column if exists referral_credit_uzs;
