-- 0027: Clear the Supabase advisor's `security_definer_view` warnings on the
-- two rollup views (campaign_stats, campaign_interest_stats).
--
-- Both were created without `security_invoker`, so they run as their owner
-- (postgres, which owns the base tables and is BYPASSRLS) and — via Supabase's
-- default grants on public — let ANY caller, `anon` included, read aggregates
-- computed over `pledges` / `campaign_reservations` with RLS switched off.
-- Only aggregates ever escape (no backer_id / supporter_id / note / row-level
-- amount), and `campaigns` is already world-readable under RLS
-- (campaigns_read `using (true)`, 0001), so the exposure was small — but the
-- privilege crossing was implicit and unauditable. The two views need
-- different fixes:
--
-- 1. campaign_stats has no public reader. Its only consumers are
--    /admin/payouts (an admin on the anon key, covered by pledges_admin_read,
--    0014) and admin_analytics_top_campaigns (0019), which is itself SECURITY
--    DEFINER and so still sees every pledge. Plain invoker flip, plus a revoke
--    from `anon` to state the intent while payments are off.
--    ⚠ E3: when the public campaign page starts showing funds_raised it needs
--    the treatment in (2) below AND the anon grant back — an invoker view
--    returns 0 to anon, because pledges RLS scopes reads to
--    backer/owner/admin.
--
-- 2. campaign_interest_stats IS the app's public "raised" number (the anon
--    campaign page + landing ISR, plus supporter browse across other users'
--    campaigns). campaign_reservations deliberately has no public read policy,
--    so a bare invoker flip would zero every displayed total, and adding one
--    would leak exactly the row-level data the view exists to hide. Instead
--    the aggregation moves into a SECURITY DEFINER function and the view
--    becomes a thin invoker wrapper over it: same data, same shape, no app
--    changes, but the RLS crossing is now explicit, search_path-pinned, and
--    controlled by an EXECUTE grant.
--
--    This does NOT narrow exposure — an invoker view requires the caller to
--    hold EXECUTE, so campaign_interest_rollup() is directly callable at
--    /rest/v1/rpc/ and returns the same aggregates. It buys auditability and a
--    clean advisor, not secrecy.
--
--    Perf note: PostgREST cannot push the app's `.in("campaign_id", ids)`
--    filters into a set-returning function, so each request aggregates the
--    whole reservations table and filters after. Fine at launch scale; add a
--    parameterized campaign_interest_rollup(uuid[]) for the hot paths if it
--    ever shows up in timings.

-- ── 1. campaign_stats: pledge rollups, admin-only while payments are off ─────
alter view campaign_stats set (security_invoker = on);

revoke select on campaign_stats from anon;
grant select on campaign_stats to authenticated;

comment on view campaign_stats is
  'Pledge rollups (funds_raised / backers_count / progress). security_invoker: '
  'rows reflect the caller''s own pledges RLS, so only admins (pledges_admin_read) '
  'and SECURITY DEFINER callers see platform-wide totals. Not granted to anon '
  'while PAYMENTS_ENABLED is off — see 0027 for what E3 must restore.';

-- ── 2. campaign_interest_stats: public reservation rollups via a definer fn ──
create or replace function campaign_interest_rollup()
returns table (
  campaign_id              uuid,
  reserved_interest_amount numeric,
  reservers_count          bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    coalesce(sum(r.intended_amount) filter (where r.status = 'active'), 0),
    count(distinct r.supporter_id) filter (where r.status = 'active')
  from campaigns c
  left join campaign_reservations r on r.campaign_id = c.id
  group by c.id;
$$;

-- Aggregate-only by construction: the function returns no reserver identity,
-- note, or per-reservation amount, so granting it to anon publishes strictly
-- what the campaign page already shows.
revoke execute on function campaign_interest_rollup() from public;
grant execute on function campaign_interest_rollup() to anon, authenticated;

comment on function campaign_interest_rollup() is
  'Aggregate-only reservation rollups per campaign. SECURITY DEFINER by design: '
  'campaign_reservations is owner/supporter/admin-scoped under RLS, but the '
  'totals are public. Backs the campaign_interest_stats view.';

-- Dropped rather than replaced so the view is rebuilt from the function with no
-- column-type carry-over from 0021; nothing in SQL depends on it (app code
-- reads it over PostgREST). Grants are re-issued explicitly instead of relying
-- on Supabase's default privileges for newly created relations.
drop view if exists campaign_interest_stats;

create view campaign_interest_stats with (security_invoker = on) as
  select * from campaign_interest_rollup();

grant select on campaign_interest_stats to anon, authenticated;

comment on view campaign_interest_stats is
  'The app''s displayed "raised" numbers (reserved interest — no money is '
  'collected in the no-payment launch). security_invoker: the RLS crossing lives '
  'in campaign_interest_rollup(), not in this view.';
