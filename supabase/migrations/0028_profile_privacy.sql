-- 0028: Profile privacy and allowlisted presentation surfaces.
--
-- Historical policy `profiles_read using (true)` exposed every profile column
-- to the Data API, including phone, location, preferences, role/status, and
-- investment ranges. This migration makes the base table owner/admin-only and
-- publishes only the three fields required by current campaign UI.
--
-- Forward-remediation plan: if a public field must be removed, replace the
-- allowlist function and recreate its view in a new migration. If this change
-- breaks an undiscovered consumer, migrate that consumer to an equally narrow
-- relationship-scoped function; never restore broad SELECT on profiles.

-- ── 1. Base profile table: authenticated owner/admin reads only ─────────────

drop policy if exists profiles_read on public.profiles;
drop policy if exists profiles_owner_read on public.profiles;
drop policy if exists profiles_admin_read on public.profiles;

-- ACLs are explicit because RLS controls rows, not whether a caller may name
-- the table at all. The service role remains available to trusted seed/admin
-- tooling; browser callers all use the authenticated role plus the policies.
revoke select on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated, service_role;
grant insert, update, delete on table public.profiles to service_role;

create policy profiles_owner_read on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy profiles_admin_read on public.profiles
  for select to authenticated
  using ((select public.is_admin()));

-- A suspended user must still read their row so login can observe `status` and
-- sign them out, but no suspended account may change profile data. Column-level
-- UPDATE grants from 0014 continue to block role/status/identity escalation.
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (
    (select auth.uid()) = id
    and (select public.is_active_user())
  )
  with check (
    (select auth.uid()) = id
    and (select public.is_active_user())
  );

-- ── 2. Public founder projection ────────────────────────────────────────────

-- The function is the intentional RLS crossing. Its return type is itself the
-- allowlist, so calling the RPC directly cannot reveal fields omitted by the
-- view. Anonymous callers see active founders attached to a public campaign;
-- an active authenticated user may additionally resolve their own row (needed
-- for founder draft preview without publishing the draft or the profile).
create or replace function public.public_profile_rows()
returns table (
  id uuid,
  name text,
  identity_verified boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.name, p.identity_verified
  from public.profiles p
  where p.status = 'active'
    and (
      p.id = auth.uid()
      or (
        p.role = 'founder'
        and exists (
          select 1
          from public.campaigns c
          where c.owner_id = p.id
            and c.status in ('active', 'successful', 'ended')
        )
      )
    );
$$;

revoke execute on function public.public_profile_rows() from public, anon, authenticated;
grant execute on function public.public_profile_rows() to anon, authenticated;

create view public.public_profiles
with (security_invoker = true, security_barrier = true)
as
  select id, name, identity_verified
  from public.public_profile_rows();

revoke all on table public.public_profiles from public, anon, authenticated;
grant select on table public.public_profiles to anon, authenticated;

comment on function public.public_profile_rows() is
  'Allowlisted profile presentation rows: id, name, identity_verified only. '
  'Anonymous callers see active founders with public campaigns; authenticated '
  'users may also resolve their own active row.';
comment on view public.public_profiles is
  'Public profile allowlist backed by public_profile_rows(). Never add a column '
  'without an explicit privacy review.';

-- ── 3. Campaign-owner supporter-name projection ─────────────────────────────

-- Reservation screens need a supporter's display name, but that does not make
-- every supporter's registration name public. Return names only when the caller
-- owns a campaign on which that supporter has a reservation.
create or replace function public.reservation_supporter_profile_rows()
returns table (
  id uuid,
  name text
)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct p.id, p.name
  from public.profiles p
  join public.campaign_reservations r on r.supporter_id = p.id
  join public.campaigns c on c.id = r.campaign_id
  where c.owner_id = auth.uid()
    and public.is_active_user();
$$;

revoke execute on function public.reservation_supporter_profile_rows()
  from public, anon, authenticated;
grant execute on function public.reservation_supporter_profile_rows()
  to authenticated;

create view public.reservation_supporter_profiles
with (security_invoker = true, security_barrier = true)
as
  select id, name
  from public.reservation_supporter_profile_rows();

revoke all on table public.reservation_supporter_profiles
  from public, anon, authenticated;
grant select on table public.reservation_supporter_profiles to authenticated;

comment on function public.reservation_supporter_profile_rows() is
  'Relationship-scoped supporter display names for active campaign owners. '
  'Returns no contact, preference, role, status, or verification data.';
comment on view public.reservation_supporter_profiles is
  'Supporter id/name rows limited to reservations on campaigns owned by the '
  'authenticated caller.';

-- ── 4. Aggregate-only landing statistic ────────────────────────────────────

-- Preserve the existing "registered supporters" landing metric without
-- publishing profile roles or supporter identities. Suspended accounts remain
-- registered and therefore remain in the aggregate, matching the old query.
create or replace function public.public_registered_supporter_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)
  from public.profiles p
  where p.role = 'supporter';
$$;

revoke execute on function public.public_registered_supporter_count()
  from public, anon, authenticated;
grant execute on function public.public_registered_supporter_count()
  to anon, authenticated;

comment on function public.public_registered_supporter_count() is
  'Aggregate registered-supporter count for public landing statistics. Returns '
  'no profile row or identity data.';
