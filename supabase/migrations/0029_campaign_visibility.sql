-- 0029: Campaign lifecycle visibility and relationship-private tier data.
--
-- The original campaign/content SELECT policies used `using (true)`, so an
-- anonymous Data API caller could read draft, submitted, and cancelled rows,
-- their child content, media URLs, and reservation aggregates. Public UI
-- status filters were presentation only and did not form a security boundary.
--
-- Public campaign states are active, successful, and ended. An owner retains
-- read-only access to every state of their own campaign (including while their
-- account is suspended); existing write policies continue to require an active
-- account. Database-authorized admins retain access to every state.

-- ── 1. One canonical campaign-read predicate ────────────────────────────────

create or replace function public.can_read_campaign(p_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaigns c
    where c.id = p_campaign_id
      and (
        c.status in ('active', 'successful', 'ended')
        or c.owner_id = auth.uid()
        or public.is_admin()
      )
  );
$$;

revoke execute on function public.can_read_campaign(uuid)
  from public, anon, authenticated;
grant execute on function public.can_read_campaign(uuid)
  to anon, authenticated;

comment on function public.can_read_campaign(uuid) is
  'Canonical campaign SELECT rule: public lifecycle state, campaign owner, or '
  'database-authorized admin. A false result does not distinguish a missing '
  'campaign from one the caller may not see.';

-- ── 2. Campaign and content-child row visibility ────────────────────────────

drop policy if exists campaigns_read on public.campaigns;
drop policy if exists campaigns_visible_read on public.campaigns;
create policy campaigns_visible_read on public.campaigns
  for select to anon, authenticated
  using (public.can_read_campaign(id));

drop policy if exists tiers_read on public.reward_tiers;
drop policy if exists tiers_visible_read on public.reward_tiers;
create policy tiers_visible_read on public.reward_tiers
  for select to anon, authenticated
  using (public.can_read_campaign(campaign_id));

drop policy if exists updates_read on public.campaign_updates;
drop policy if exists updates_visible_read on public.campaign_updates;
create policy updates_visible_read on public.campaign_updates
  for select to anon, authenticated
  using (public.can_read_campaign(campaign_id));

drop policy if exists milestones_read on public.campaign_milestones;
drop policy if exists milestones_visible_read on public.campaign_milestones;
create policy milestones_visible_read on public.campaign_milestones
  for select to anon, authenticated
  using (public.can_read_campaign(campaign_id));

drop policy if exists team_read on public.team_members;
drop policy if exists team_visible_read on public.team_members;
create policy team_visible_read on public.team_members
  for select to anon, authenticated
  using (public.can_read_campaign(campaign_id));

-- State the browser ACL boundary explicitly instead of inheriting hosted
-- default privileges. RLS still decides which rows each browser role receives.
revoke select on table public.campaigns
  from public, anon, authenticated;
grant select on table public.campaigns
  to anon, authenticated, service_role;

revoke select on table public.campaign_updates
  from public, anon, authenticated;
grant select on table public.campaign_updates
  to anon, authenticated, service_role;

revoke select on table public.campaign_milestones
  from public, anon, authenticated;
grant select on table public.campaign_milestones
  to anon, authenticated, service_role;

revoke select on table public.team_members
  from public, anon, authenticated;
grant select on table public.team_members
  to anon, authenticated, service_role;

-- telegram_link is a backer invite, not public campaign content. PostgreSQL
-- RLS controls rows rather than columns, so browser roles receive an explicit
-- public column allowlist and retrieve authorized invite links only through
-- the relationship-scoped projections below.
revoke select on table public.reward_tiers
  from public, anon, authenticated;
grant select (
  id,
  campaign_id,
  name,
  amount_uzs,
  description,
  estimated_delivery,
  quantity_limit,
  slots_taken,
  sort_order,
  created_at,
  is_popular
) on table public.reward_tiers to anon, authenticated;
grant select on table public.reward_tiers to service_role;

-- ── 3. Owner/admin tier-private projection ──────────────────────────────────

create or replace function public.reward_tier_private_rows()
returns table (
  tier_id uuid,
  campaign_id uuid,
  telegram_link text
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.campaign_id, t.telegram_link
  from public.reward_tiers t
  join public.campaigns c on c.id = t.campaign_id
  where c.owner_id = auth.uid()
     or public.is_admin();
$$;

revoke execute on function public.reward_tier_private_rows()
  from public, anon, authenticated;
grant execute on function public.reward_tier_private_rows()
  to authenticated;

create view public.reward_tier_private_details
with (security_invoker = true, security_barrier = true)
as
  select tier_id, campaign_id, telegram_link
  from public.reward_tier_private_rows();

revoke all on table public.reward_tier_private_details
  from public, anon, authenticated;
grant select on table public.reward_tier_private_details to authenticated;

comment on function public.reward_tier_private_rows() is
  'Tier Telegram invites for the campaign owner or a database-authorized '
  'admin. Reservation holders receive only their matching invite through '
  'supporter_reservation_display_rows().';
comment on view public.reward_tier_private_details is
  'Owner/admin relationship-scoped reward-tier private fields.';

-- ── 4. Reservation-owner historical presentation ───────────────────────────

-- Tight campaign RLS must not erase a supporter's own reservation history
-- when an active campaign is later cancelled. This projection crosses RLS only
-- for the caller's reservation rows and exposes the minimal campaign/tier
-- presentation fields current history, dashboard, rewards, and confirmation
-- screens already require. It does not expose campaign bodies or child rows.
create or replace function public.supporter_reservation_display_rows()
returns table (
  reservation_id uuid,
  reservation_ref text,
  intended_amount numeric,
  reservation_status public.reservation_status,
  reservation_created_at timestamptz,
  campaign_id uuid,
  campaign_slug text,
  campaign_name text,
  campaign_category text,
  campaign_status public.campaign_status,
  campaign_funding_goal numeric,
  reward_tier_id uuid,
  reward_tier_name text,
  reward_tier_description text,
  reward_tier_estimated_delivery date,
  reward_tier_amount_uzs numeric,
  reward_tier_telegram_link text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    r.id,
    r.reservation_ref,
    r.intended_amount,
    r.status,
    r.created_at,
    c.id,
    c.slug,
    c.name,
    c.category,
    c.status,
    c.funding_goal,
    t.id,
    t.name,
    t.description,
    t.estimated_delivery,
    t.amount_uzs,
    case
      when r.status = 'active'
       and c.status in ('active', 'successful', 'ended')
      then t.telegram_link
      else null
    end
  from public.campaign_reservations r
  join public.campaigns c on c.id = r.campaign_id
  left join public.reward_tiers t on t.id = r.reward_tier_id
  where r.supporter_id = auth.uid();
$$;

revoke execute on function public.supporter_reservation_display_rows()
  from public, anon, authenticated;
grant execute on function public.supporter_reservation_display_rows()
  to authenticated;

create view public.supporter_reservation_display
with (security_invoker = true, security_barrier = true)
as
  select
    reservation_id,
    reservation_ref,
    intended_amount,
    reservation_status,
    reservation_created_at,
    campaign_id,
    campaign_slug,
    campaign_name,
    campaign_category,
    campaign_status,
    campaign_funding_goal,
    reward_tier_id,
    reward_tier_name,
    reward_tier_description,
    reward_tier_estimated_delivery,
    reward_tier_amount_uzs,
    reward_tier_telegram_link
  from public.supporter_reservation_display_rows();

revoke all on table public.supporter_reservation_display
  from public, anon, authenticated;
grant select on table public.supporter_reservation_display to authenticated;

comment on function public.supporter_reservation_display_rows() is
  'Minimal campaign/reward presentation for the authenticated supporter''s '
  'own reservations, including private-state history. Telegram invites are '
  'returned only for active reservations on public campaigns.';
comment on view public.supporter_reservation_display is
  'Reservation-owner display projection; never use as general campaign access.';

-- ── 5. Aggregate visibility follows the campaign matrix ─────────────────────

create or replace function public.campaign_interest_rollup()
returns table (
  campaign_id uuid,
  reserved_interest_amount numeric,
  reservers_count bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.id,
    coalesce(sum(r.intended_amount) filter (where r.status = 'active'), 0),
    count(distinct r.supporter_id) filter (where r.status = 'active')
  from public.campaigns c
  left join public.campaign_reservations r on r.campaign_id = c.id
  where public.can_read_campaign(c.id)
  group by c.id;
$$;

revoke execute on function public.campaign_interest_rollup()
  from public, anon, authenticated;
grant execute on function public.campaign_interest_rollup()
  to anon, authenticated;

alter view public.campaign_interest_stats
  set (security_invoker = true, security_barrier = true);
revoke all on table public.campaign_interest_stats
  from public, anon, authenticated;
grant select on table public.campaign_interest_stats to anon, authenticated;

comment on function public.campaign_interest_rollup() is
  'Aggregate-only reservation interest for campaigns visible to the caller. '
  'Direct RPC execution follows the same lifecycle/owner/admin rule as the '
  'campaign_interest_stats view.';
