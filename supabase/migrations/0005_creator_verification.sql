-- ════════════════════════════════════════════════════════════════════════════
-- Project-page redesign — creator MyID verification badge
--
-- The supporter/public project page wants a "✓ Личность подтверждена через MyID"
-- badge next to the creator. The only signal for that is the creator's KYC, but
-- kyc_verifications is read-only to the row owner (RLS kyc_read = auth.uid() =
-- profile_id), so a SUPPORTER can never read the CREATOR's kyc row. profiles, by
-- contrast, is world-readable (profiles_read = using(true)).
--
-- So we denormalize a single public boolean onto profiles and keep it in sync
-- with kyc_verifications.identity_verified via a SECURITY DEFINER trigger (the
-- verifier updates the kyc row from the back office; the trigger mirrors the flag
-- to profiles, which a plain profiles_update RLS policy would otherwise block).
-- Only the boolean is exposed — no other KYC detail leaks.
-- ════════════════════════════════════════════════════════════════════════════

alter table profiles
  add column if not exists identity_verified boolean not null default false;

-- Mirror kyc_verifications.identity_verified onto the owning profile row.
create or replace function sync_identity_verified()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update profiles
     set identity_verified = new.identity_verified
   where id = new.profile_id;
  return new;
end;
$$;

drop trigger if exists trg_kyc_sync_identity_verified on kyc_verifications;
create trigger trg_kyc_sync_identity_verified
  after insert or update of identity_verified on kyc_verifications
  for each row execute function sync_identity_verified();

-- Backfill from any existing verified KYC rows.
update profiles p
   set identity_verified = k.identity_verified
  from kyc_verifications k
 where k.profile_id = p.id
   and p.identity_verified is distinct from k.identity_verified;
