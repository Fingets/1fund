-- Auth integration: on auth.users insert, create a matching public.profiles
-- row and mirror the role into app_metadata so it's available in the JWT
-- without an extra DB lookup in middleware.
--
-- The server action that calls supabase.auth.signUp passes role + full_name
-- via options.data, which Supabase stores in raw_user_meta_data. This trigger
-- promotes the trusted fields into app_metadata (server-controlled) and into
-- the profiles table.

create or replace function public.handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_full_name text;
  v_locale text;
begin
  -- Role assignment from signup metadata. `raw_user_meta_data` is
  -- client-supplied so we ONLY honor the two self-service roles. The
  -- 'admin' enum value is server-only — admins are minted by an admin
  -- shell that updates `raw_app_meta_data` directly. Casting 'admin' here
  -- would let any caller of supabase.auth.signUp self-assign admin.
  case new.raw_user_meta_data ->> 'role'
    when 'founder' then v_role := 'founder';
    when 'investor' then v_role := 'investor';
    else v_role := 'investor';
  end case;

  v_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(new.email, '@', 1)
  );
  v_locale := coalesce(nullif(new.raw_user_meta_data ->> 'locale', ''), 'uz');

  insert into public.profiles (id, role, full_name, locale)
  values (new.id, v_role, v_full_name, v_locale);

  -- Mirror role into app_metadata so middleware can read it from the JWT.
  -- raw_app_meta_data is server-controlled (clients cannot self-modify it).
  update auth.users
  set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
    || jsonb_build_object('role', v_role::text)
  where id = new.id;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Founder + investor profile extension rows are created on demand by server
-- actions (so we can collect role-specific fields in the signup form before
-- inserting). No trigger needed.
