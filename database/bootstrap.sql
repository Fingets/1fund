-- Portable substrate for replaying the immutable application migration history.
-- These are ordinary PostgreSQL schemas, not Supabase services.
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select from pg_roles where rolname = 'service_role') then create role service_role nologin; end if;
end $$;
-- Data API may already own authenticated and grant SET through neon_superuser
-- without ADMIN. Do not try to re-grant an existing effective membership.
do $$ declare role_name text; begin
  foreach role_name in array array['anon', 'authenticated', 'service_role'] loop
    if not pg_has_role(current_user, role_name, 'SET') then
      execute format('grant %I to %I', role_name, current_user);
    end if;
  end loop;
end $$;
create schema if not exists auth;
create schema if not exists storage;
create schema if not exists identity;
create schema if not exists migration;
revoke all on schema identity, migration, storage from public;
grant usage on schema public, storage to anon, authenticated, service_role;

-- Neon owns the extension's auth schema. Do not alter its ACL or create
-- compatibility tables there. Only configure the locally owned fallback.
do $$ begin
  if exists (select from pg_namespace where nspname = 'auth' and nspowner = current_user::regrole) then
    revoke all on schema auth from public;
    grant usage on schema auth to anon, authenticated, service_role;
  end if;
end $$;

-- Neon supplies these via pg_session_jwt. Local PostgreSQL/PostgREST needs
-- the compatible helpers; never replace an installed Neon extension function.
do $bootstrap$ begin
  if to_regprocedure('auth.jwt()') is null then
    execute $fn$ create function auth.jwt() returns jsonb language sql stable as
      'select coalesce(nullif(current_setting(''request.jwt.claims'', true), '''')::jsonb, ''{}''::jsonb)' $fn$;
  end if;
  if to_regprocedure('auth.uid()') is null then
    execute $fn$ create function auth.uid() returns uuid language sql stable as
      'select nullif(auth.jwt()->>''sub'', '''')::uuid' $fn$;
  end if;
end $bootstrap$;
create table if not exists identity.legacy_users (
  id uuid primary key, email text, raw_user_meta_data jsonb not null default '{}', created_at timestamptz default now()
);
create table if not exists identity.legacy_mfa_factors (
  id uuid primary key default gen_random_uuid(), user_id uuid references identity.legacy_users(id) on delete cascade, status text not null
);
create table if not exists storage.buckets (
  id text primary key, name text not null, public boolean not null default false,
  file_size_limit bigint, allowed_mime_types text[]
);
create table if not exists storage.objects (
  id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
  name text not null, owner uuid, metadata jsonb not null default '{}', created_at timestamptz not null default now(),
  unique (bucket_id, name)
);
alter table storage.objects enable row level security;
create or replace function storage.foldername(name text) returns text[] language sql immutable as
  $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1)-1] $$;
grant select, insert, update, delete on storage.objects to authenticated;
grant select on storage.buckets to authenticated;

-- Reproduce the historical public-schema ACL defaults BEFORE migrations.
-- Later privacy/finance migrations revoke broad grants and add column grants.
-- Do not apply broad grants again after replaying the history.
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
create table if not exists migration.applied (name text primary key, sha256 text not null, applied_at timestamptz default now());
