-- Neon creates an `anonymous` role, while historical 1Fund policies use `anon`.
-- Let the Data API authenticator SET the application's public role without
-- inheriting it. Never grant it service_role or access to private schemas.
do $$ begin
  if exists (select from pg_roles where rolname = 'authenticator') then
    grant anon to authenticator with inherit false, set true;
  end if;
end $$;
