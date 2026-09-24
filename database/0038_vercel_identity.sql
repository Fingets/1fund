-- Better Auth tables live in the unexposed identity schema. Mirror only the
-- identifiers required by existing application FKs, triggers and admin RPCs.
create function identity.sync_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from identity.legacy_users where id = old.id::uuid;
    return old;
  end if;
  insert into identity.legacy_users(id, email, raw_user_meta_data)
    values (new.id::uuid, new.email, jsonb_build_object('name', new.name, 'role', case when new."signupRole" = 'founder' then 'founder' else 'supporter' end))
    on conflict(id) do update set email = excluded.email;
  delete from identity.legacy_mfa_factors where user_id = new.id::uuid;
  if new."twoFactorEnabled" then
    insert into identity.legacy_mfa_factors(user_id, status) values(new.id::uuid, 'verified');
  end if;
  return new;
end $$;
create trigger sync_application_user after insert or update or delete on identity.identity_user
  for each row execute function identity.sync_user();
revoke all on all tables in schema identity from anon, authenticated, service_role;
revoke all on all functions in schema identity from public, anon, authenticated, service_role;

-- A real, unexpired, second-factor-verified session must back an AAL2 claim.
-- Removing or revoking a session takes effect at the database boundary.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.status = 'active')
  and exists (select 1 from identity.identity_session s
    where s.id::text = auth.jwt()->>'session_id' and s."userId"::text = auth.uid()::text and s."expiresAt" > now()
      and s."mfaVerified" and auth.jwt()->>'aal' = 'aal2');
$$;

-- Future migrations must declare their intended privileges explicitly.
alter default privileges in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges in schema public revoke all on sequences from anon, authenticated, service_role;
revoke create on schema public from public, anon, authenticated;

-- The media registry retains the historical Storage RLS. Only server upload
-- handlers access this schema; the Neon Data API exposes public alone.
create index storage_object_url on storage.objects ((metadata->>'url'));

-- Pending/finalized KYC metadata is written by the upload completion route
-- under the owner's RLS identity after checking the private object in UZ.
-- No anonymous schema privileges are needed on the registry.
revoke all on schema storage from anon;
