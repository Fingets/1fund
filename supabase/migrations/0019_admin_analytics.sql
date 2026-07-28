-- ════════════════════════════════════════════════════════════════════════════
-- Admin dashboard (A5) — platform analytics aggregates
--
-- Platform-wide analytics can't be computed client-side: sensitive tables are
-- owner-scoped under RLS and the API caps result sets (max_rows), so client
-- aggregation would be wrong by construction. Each RPC is SECURITY DEFINER +
-- STABLE, guarded by is_admin(), and returns pre-aggregated rows sized for
-- charts. Buckets/metrics arrive as VALUES (never interpolated into SQL).
-- ════════════════════════════════════════════════════════════════════════════

-- Time series over a whitelisted metric. Sparse buckets (empty periods are
-- absent); the chart layer zero-fills.
create or replace function admin_analytics_timeseries(
  p_metric text,
  p_from   date,
  p_to     date,
  p_bucket text default 'day'
)
returns table (bucket_start date, value numeric)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_bucket not in ('day', 'week', 'month') then
    raise exception 'invalid bucket: %', p_bucket;
  end if;

  if p_metric = 'pledged_amount' then
    return query
      select date_trunc(p_bucket, p.pledged_at)::date, sum(p.amount)::numeric
      from pledges p
      where p.status in ('authorized', 'captured')
        and p.pledged_at >= p_from and p.pledged_at < p_to + 1
      group by 1 order by 1;
  elsif p_metric = 'pledge_count' then
    return query
      select date_trunc(p_bucket, p.pledged_at)::date, count(*)::numeric
      from pledges p
      where p.status in ('authorized', 'captured')
        and p.pledged_at >= p_from and p.pledged_at < p_to + 1
      group by 1 order by 1;
  elsif p_metric = 'signups' then
    return query
      select date_trunc(p_bucket, pr.created_at)::date, count(*)::numeric
      from profiles pr
      where pr.role <> 'admin'
        and pr.created_at >= p_from and pr.created_at < p_to + 1
      group by 1 order by 1;
  elsif p_metric = 'campaigns_created' then
    return query
      select date_trunc(p_bucket, c.created_at)::date, count(*)::numeric
      from campaigns c
      where c.created_at >= p_from and c.created_at < p_to + 1
      group by 1 order by 1;
  else
    raise exception 'invalid metric: %', p_metric;
  end if;
end $$;
revoke execute on function admin_analytics_timeseries(text, date, date, text) from public, anon;
grant execute on function admin_analytics_timeseries(text, date, date, text) to authenticated;

-- Signups per bucket split by role (founder vs supporter growth).
create or replace function admin_analytics_signups_by_role(
  p_from   date,
  p_to     date,
  p_bucket text default 'week'
)
returns table (bucket_start date, founders numeric, supporters numeric)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_bucket not in ('day', 'week', 'month') then
    raise exception 'invalid bucket: %', p_bucket;
  end if;
  return query
    select date_trunc(p_bucket, pr.created_at)::date,
           count(*) filter (where pr.role = 'founder')::numeric,
           count(*) filter (where pr.role = 'supporter')::numeric
    from profiles pr
    where pr.role <> 'admin'
      and pr.created_at >= p_from and pr.created_at < p_to + 1
    group by 1 order by 1;
end $$;
revoke execute on function admin_analytics_signups_by_role(date, date, text) from public, anon;
grant execute on function admin_analytics_signups_by_role(date, date, text) to authenticated;

-- Campaign outcomes: counts by stored status + success rate among settled.
create or replace function admin_analytics_campaign_success()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  select jsonb_build_object(
    'byStatus', (
      select coalesce(jsonb_object_agg(s.status, s.cnt), '{}'::jsonb)
      from (select status::text, count(*) cnt from campaigns group by status) s
    ),
    'settled', (select count(*) from campaigns where status in ('successful', 'ended')),
    'successful', (select count(*) from campaigns where status = 'successful'),
    'successRatePct', (
      select case when count(*) = 0 then 0
        else round(count(*) filter (where status = 'successful') * 100.0 / count(*))
      end
      from campaigns where status in ('successful', 'ended')
    )
  ) into v;
  return v;
end $$;
revoke execute on function admin_analytics_campaign_success() from public, anon;
grant execute on function admin_analytics_campaign_success() to authenticated;

-- Per-category rollup (null category → 'uncategorized').
create or replace function admin_analytics_category_breakdown()
returns table (category text, campaigns bigint, pledged numeric)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  return query
    select coalesce(c.category, 'uncategorized'),
           count(distinct c.id),
           coalesce(sum(p.amount) filter (where p.status in ('authorized', 'captured')), 0)::numeric
    from campaigns c
    left join pledges p on p.campaign_id = c.id
    group by 1
    order by 3 desc;
end $$;
revoke execute on function admin_analytics_category_breakdown() from public, anon;
grant execute on function admin_analytics_category_breakdown() to authenticated;

-- KYC funnel: everyone → submitted docs → per-status outcome.
create or replace function admin_analytics_kyc_funnel()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  select jsonb_build_object(
    'users',     (select count(*) from profiles where role <> 'admin'),
    'submitted', (select count(*) from kyc_verifications where documents_submitted),
    'pending',   (select count(*) from kyc_verifications where status = 'pending' and documents_submitted),
    'verified',  (select count(*) from kyc_verifications where status = 'verified'),
    'rejected',  (select count(*) from kyc_verifications where status = 'rejected')
  ) into v;
  return v;
end $$;
revoke execute on function admin_analytics_kyc_funnel() from public, anon;
grant execute on function admin_analytics_kyc_funnel() to authenticated;

-- Leaderboards.
create or replace function admin_analytics_top_campaigns(p_limit integer default 10)
returns table (campaign_id uuid, name text, slug text, status text,
               funds_raised numeric, backers_count bigint, progress numeric)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  return query
    select c.id, c.name, c.slug, c.status::text,
           coalesce(s.funds_raised, 0)::numeric,
           coalesce(s.backers_count, 0)::bigint,
           coalesce(s.progress, 0)::numeric
    from campaigns c
    left join campaign_stats s on s.campaign_id = c.id
    order by coalesce(s.funds_raised, 0) desc
    limit least(greatest(p_limit, 1), 50);
end $$;
revoke execute on function admin_analytics_top_campaigns(integer) from public, anon;
grant execute on function admin_analytics_top_campaigns(integer) to authenticated;

create or replace function admin_analytics_top_backers(p_limit integer default 10)
returns table (backer_id uuid, name text, total_pledged numeric, pledge_count bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  return query
    select p.backer_id, pr.name, sum(p.amount)::numeric, count(*)::bigint
    from pledges p
    join profiles pr on pr.id = p.backer_id
    where p.status in ('authorized', 'captured')
    group by p.backer_id, pr.name
    order by 3 desc
    limit least(greatest(p_limit, 1), 50);
end $$;
revoke execute on function admin_analytics_top_backers(integer) from public, anon;
grant execute on function admin_analytics_top_backers(integer) to authenticated;
