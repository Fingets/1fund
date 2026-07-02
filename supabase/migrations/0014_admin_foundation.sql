-- ════════════════════════════════════════════════════════════════════════════
-- Admin dashboard (A1) — foundation: authorization, hardening, audit, overview
--
-- The admin area runs on the ANON key like the rest of the app: all admin
-- power derives from the signed-in admin's session passing is_admin() inside
-- RLS policies and SECURITY DEFINER RPCs. The service-role key never reaches
-- the client (it stays reserved for seeding / E3 settlement).
--
-- This migration also closes the two escalation paths that the new 'admin'
-- enum value would otherwise open:
--   1. handle_new_user copied any client-supplied metadata role verbatim →
--      signUp({data:{role:'admin'}}) would mint an admin. Now whitelist-mapped.
--   2. profiles_update RLS scopes ROWS only, and Supabase's default grants give
--      `authenticated` UPDATE on every COLUMN → a user could set role='admin'
--      on their own row. Now locked down with column-level grants.
-- ════════════════════════════════════════════════════════════════════════════

-- ── 1. Harden handle_new_user: signup metadata can never mint an admin ───────
-- Whitelist-MAP (not reject): rejecting would abort the auth.users insert and
-- break signUp entirely; mapping also fixes the pre-existing crash on garbage
-- role values. 'founder' stays founder; anything else becomes 'supporter'.
-- Admins are created only by a service-role UPDATE (seed script / back office).
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, name)
  values (
    new.id,
    case new.raw_user_meta_data ->> 'role'
      when 'founder' then 'founder'::user_role
      else 'supporter'::user_role
    end,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  );
  return new;
end $$;

-- ── 2. Role helpers ──────────────────────────────────────────────────────────
-- SECURITY DEFINER so future tightening of profiles RLS can never recurse into
-- these; STABLE so policies written as `(select is_admin())` collapse to an
-- InitPlan (evaluated once per statement, not once per row). A suspended admin
-- loses admin power instantly (status check inside).
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create or replace function public.is_active_user()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'active'
  );
$$;
revoke execute on function public.is_active_user() from public, anon;
grant execute on function public.is_active_user() to authenticated;

-- ── 3. Profiles column lockdown (closes escalation path #2) ──────────────────
-- RLS keeps scoping WHICH rows a user may update (profiles_update: own row);
-- column grants now scope WHICH columns. Everything user-editable is granted;
-- role / status / identity_verified (and id / timestamps) are service-role or
-- trigger territory. GOTCHA for future migrations: a new user-editable profile
-- column needs an explicit `grant update (col)` here-after.
revoke update on table public.profiles from anon, authenticated;
grant update (
  name, username, phone, location, bio, avatar_url, banner_url, website,
  social_links, locale, currency, email_notifications, login_alerts,
  company_name, industry, project_description,
  investment_focus, min_investment, max_investment,
  preferred_industries, preferred_stages
) on table public.profiles to authenticated;

-- ── 4. Admin read surface ─────────────────────────────────────────────────────
-- Separate PERMISSIVE policies: they OR-compose with the existing owner/backer
-- policies, so nothing existing changes. `to authenticated` keeps anon queries
-- from ever evaluating is_admin().
create policy kyc_admin_read on kyc_verifications
  for select to authenticated using ((select is_admin()));
create policy pledges_admin_read on pledges
  for select to authenticated using ((select is_admin()));
create policy txn_admin_read on transactions
  for select to authenticated using ((select is_admin()));
create policy refunds_admin_read on refunds
  for select to authenticated using ((select is_admin()));
create policy payouts_admin_read on payouts
  for select to authenticated using ((select is_admin()));
create policy notifications_admin_read on notifications
  for select to authenticated using ((select is_admin()));

-- ── 5. Audit log ──────────────────────────────────────────────────────────────
-- Written ONLY from inside SECURITY DEFINER admin RPCs (which run as the table
-- owner and therefore bypass RLS); deliberately NO client write policies.
create table admin_audit_log (
  id           uuid primary key default gen_random_uuid(),
  admin_id     uuid not null references profiles(id) on delete restrict,
  action       text not null,              -- e.g. 'review_kyc', 'set_campaign_status'
  target_table text,
  target_id    uuid,
  details      jsonb not null default '{}',
  created_at   timestamptz not null default now()
);
create index on admin_audit_log (created_at desc);
create index on admin_audit_log (target_table, target_id);
alter table admin_audit_log enable row level security;
create policy audit_admin_read on admin_audit_log
  for select to authenticated using ((select is_admin()));

-- Internal helper for the admin RPCs. EXECUTE revoked from every client role —
-- callable only from other SECURITY DEFINER functions.
create or replace function public._log_admin_action(
  p_action text, p_target_table text, p_target_id uuid, p_details jsonb default '{}'
) returns void language sql security definer set search_path = public as $$
  insert into admin_audit_log (admin_id, action, target_table, target_id, details)
  values (auth.uid(), p_action, p_target_table, p_target_id, coalesce(p_details, '{}'));
$$;
revoke execute on function public._log_admin_action(text, text, uuid, jsonb)
  from public, anon, authenticated;

-- ── 6. Overview dashboard aggregates ──────────────────────────────────────────
-- One RPC, one round-trip: platform-wide aggregates can't be computed client-
-- side (owner-scoped RLS + the API's max_rows cap make client aggregation
-- wrong by construction).
create or replace function admin_get_overview_stats()
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v jsonb;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;

  select jsonb_build_object(
    'users', (
      select jsonb_build_object(
        'total',      count(*),
        'founders',   count(*) filter (where role = 'founder'),
        'supporters', count(*) filter (where role = 'supporter'),
        'suspended',  count(*) filter (where status = 'suspended'),
        'new30d',     count(*) filter (where created_at >= now() - interval '30 days')
      ) from profiles where role <> 'admin'
    ),
    'campaigns', (
      select coalesce(jsonb_object_agg(s.status, s.cnt), '{}'::jsonb)
      from (select status::text, count(*) as cnt from campaigns group by status) s
    ),
    'pledges', (
      select jsonb_build_object(
        'totalCount',  count(*) filter (where status in ('authorized','captured')),
        'totalAmount', coalesce(sum(amount) filter (where status in ('authorized','captured')), 0),
        'count30d',    count(*) filter (where status in ('authorized','captured')
                                          and pledged_at >= now() - interval '30 days'),
        'amount30d',   coalesce(sum(amount) filter (where status in ('authorized','captured')
                                          and pledged_at >= now() - interval '30 days'), 0)
      ) from pledges
    ),
    'kycPending', (
      select count(*) from kyc_verifications
      where status = 'pending' and documents_submitted
    ),
    'pledgesDaily', (
      select coalesce(
        jsonb_agg(jsonb_build_object('day', d.day, 'amount', d.amount, 'count', d.cnt)
                  order by d.day),
        '[]'::jsonb)
      from (
        select date_trunc('day', pledged_at)::date as day,
               sum(amount) as amount, count(*) as cnt
        from pledges
        where status in ('authorized','captured')
          and pledged_at >= now() - interval '14 days'
        group by 1
      ) d
    ),
    'recentPledges', (
      select coalesce(
        jsonb_agg(jsonb_build_object(
          'id', r.id, 'amount', r.amount, 'pledgedAt', r.pledged_at,
          'backerName', r.backer_name, 'campaignName', r.campaign_name,
          'campaignSlug', r.campaign_slug)
          order by r.pledged_at desc),
        '[]'::jsonb)
      from (
        select p.id, p.amount, p.pledged_at,
               b.name as backer_name, c.name as campaign_name, c.slug as campaign_slug
        from pledges p
        join profiles b on b.id = p.backer_id
        join campaigns c on c.id = p.campaign_id
        order by p.pledged_at desc
        limit 8
      ) r
    ),
    'recentCampaigns', (
      select coalesce(
        jsonb_agg(jsonb_build_object(
          'id', r.id, 'name', r.name, 'slug', r.slug, 'status', r.status,
          'createdAt', r.created_at, 'ownerName', r.owner_name)
          order by r.created_at desc),
        '[]'::jsonb)
      from (
        select c.id, c.name, c.slug, c.status::text, c.created_at, o.name as owner_name
        from campaigns c
        join profiles o on o.id = c.owner_id
        order by c.created_at desc
        limit 5
      ) r
    )
  ) into v;

  return v;
end $$;
revoke execute on function admin_get_overview_stats() from public, anon;
grant execute on function admin_get_overview_stats() to authenticated;
