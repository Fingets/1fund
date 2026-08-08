-- ════════════════════════════════════════════════════════════════════════════
-- Per-campaign private Telegram channel (admin-provisioned at approval)
--
-- Product rule: an administrator creates the campaign's Telegram channel by
-- hand, then pastes its invite link while approving the campaign. The founder
-- gets a join button once the campaign is live; a supporter gets one once they
-- hold an ACTIVE reservation on that campaign.
--
-- Why a separate table rather than a `campaigns.telegram_link` column:
--   * 0029 grants table-level SELECT on public.campaigns to anon, so a column
--     there would be readable by every anonymous visitor of a public campaign;
--   * 0031 grants table-level UPDATE on public.campaigns to authenticated, so
--     the owning founder could overwrite an admin-controlled value directly
--     through the Data API.
-- A dedicated table gets its own ACL and its own RLS rows, and — because it
-- carries NO insert/update/delete grant for browser roles — can only ever be
-- written by the SECURITY DEFINER admin RPCs below. That is the same posture
-- kyc_verifications and transactions already use.
--
-- This supersedes reward_tiers.telegram_link (0009) as the product's Telegram
-- surface. That column, its projections (0029/0030), and its data are left
-- untouched: this migration removes no history and destroys no rows.
-- ════════════════════════════════════════════════════════════════════════════

-- ── 1. Link shape ───────────────────────────────────────────────────────────

-- Host-anchored so a lookalike host cannot pass. `://` is required before the
-- host and the host must terminate at `/`, so `https://t.me.evil.com/x` and
-- `https://evil.com/t.me/x` are both rejected. Mirrors the anchoring in
-- utils/video-embed.ts, and satisfies INPUT-001 (approved protocol + host).
create or replace function public.is_valid_telegram_invite(p_link text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_link is not null
     and p_link ~ '^https://(t\.me|telegram\.me)/[A-Za-z0-9_+/-]+$'
     and length(p_link) <= 500;
$$;

comment on function public.is_valid_telegram_invite(text) is
  'True for an https t.me/telegram.me invite link. Host-anchored: a lookalike '
  'host or a non-https scheme is rejected.';

-- ── 2. Channel table ────────────────────────────────────────────────────────

create table if not exists public.campaign_telegram_channels (
  campaign_id uuid primary key
    references public.campaigns(id) on delete cascade,
  invite_link text not null
    constraint campaign_telegram_channels_invite_link_valid
    check (public.is_valid_telegram_invite(invite_link)),
  set_by      uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists trg_campaign_telegram_channels_updated
  on public.campaign_telegram_channels;
create trigger trg_campaign_telegram_channels_updated
  before update on public.campaign_telegram_channels
  for each row execute function public.set_updated_at();

alter table public.campaign_telegram_channels enable row level security;

-- Read-only for every browser role, and never for anon. Writes exist only
-- through the admin RPCs further down; with no insert/update/delete grant a
-- direct PostgREST write fails at the privilege layer, before RLS.
revoke all on table public.campaign_telegram_channels
  from public, anon, authenticated;
grant select on table public.campaign_telegram_channels to authenticated;
grant select, insert, update, delete
  on table public.campaign_telegram_channels to service_role;

-- ── 3. Who may read an invite ───────────────────────────────────────────────

-- The campaign owner (their own project), a database-authorized admin, or a
-- supporter holding an ACTIVE reservation on a campaign in a public lifecycle
-- state. The reservation arm mirrors the tier-invite rule 0030 already applies
-- in supporter_reservation_display_rows(): cancelling the reservation, or a
-- campaign takedown, withdraws access on the next read.
create or replace function public.can_read_campaign_telegram(p_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    public.owns_campaign(p_campaign_id)
    or public.is_admin()
    or exists (
      select 1
      from public.campaign_reservations r
      join public.campaigns c on c.id = r.campaign_id
      where r.campaign_id = p_campaign_id
        and r.supporter_id = auth.uid()
        and r.status = 'active'
        and c.status in ('active', 'successful', 'ended')
    );
$$;

revoke execute on function public.can_read_campaign_telegram(uuid)
  from public, anon;
grant execute on function public.can_read_campaign_telegram(uuid)
  to authenticated;

comment on function public.can_read_campaign_telegram(uuid) is
  'Campaign owner, authorized admin, or a supporter with an active reservation '
  'on a publicly visible campaign.';

drop policy if exists campaign_telegram_read
  on public.campaign_telegram_channels;
create policy campaign_telegram_read on public.campaign_telegram_channels
  for select to authenticated
  using ((select public.can_read_campaign_telegram(campaign_id)));

-- ── 4. Admin write path ─────────────────────────────────────────────────────

-- Rotate or repair the invite on a campaign that already has one (or attach
-- one to a campaign approved before this migration shipped).
create or replace function public.admin_set_campaign_telegram(
  p_campaign_id uuid,
  p_invite_link text
)
returns public.campaign_telegram_channels
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.campaign_telegram_channels;
  v_link text := btrim(coalesce(p_invite_link, ''));
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if not public.is_valid_telegram_invite(v_link) then
    raise exception 'validation: a valid https://t.me/… invite link is required';
  end if;
  if not exists (
    select 1 from public.campaigns c where c.id = p_campaign_id
  ) then
    raise exception 'campaign not found';
  end if;

  insert into public.campaign_telegram_channels (campaign_id, invite_link, set_by)
  values (p_campaign_id, v_link, (select auth.uid()))
  on conflict (campaign_id) do update
    set invite_link = excluded.invite_link,
        set_by      = excluded.set_by
  returning * into v_row;

  perform public._log_admin_action(
    'set_campaign_telegram', 'campaign_telegram_channels', p_campaign_id,
    jsonb_build_object('invite_link', v_link)
  );

  return v_row;
end $$;

revoke execute on function public.admin_set_campaign_telegram(uuid, text)
  from public, anon;
grant execute on function public.admin_set_campaign_telegram(uuid, text)
  to authenticated;

-- ── 5. Approval requires a channel ──────────────────────────────────────────

-- Extends the CURRENT definition, which is 0031's — not 0017's. 0031 added the
-- active/verified-founder-owner checks, the `for update of c / for share of p`
-- lock, and `search_path = ''`; all three are preserved verbatim below and the
-- only additions are the telegram branch and its audit field. (0017's body was
-- superseded; rebuilding from it would silently drop those checks.)
--
-- Approving (submitted→active) and reinstating (cancelled→active) now store the
-- invite link in the SAME transaction as the status change, so a campaign can
-- never reach 'active' without a channel. The old 3-argument signature is
-- dropped rather than left alongside this one: two overloads differing only by
-- a defaulted trailing argument is an ambiguity waiting to be resolved wrongly.
drop function if exists public.admin_set_campaign_status(
  uuid, public.campaign_status, text
);

create or replace function public.admin_set_campaign_status(
  p_campaign_id   uuid,
  p_new_status    public.campaign_status,
  p_reason        text default null,
  p_telegram_link text default null
)
returns public.campaigns
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.campaigns;
  v_from public.campaign_status;
  v_owner_verified boolean;
  v_owner_is_active_founder boolean;
  v_link text := nullif(btrim(coalesce(p_telegram_link, '')), '');
  v_existing text;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;

  select
    c.status,
    coalesce(p.identity_verified, false),
    p.role = 'founder' and p.status = 'active'
  into v_from, v_owner_verified, v_owner_is_active_founder
  from public.campaigns c
  join public.profiles p on p.id = c.owner_id
  where c.id = p_campaign_id
  for update of c
  for share of p;

  if not found then
    raise exception 'campaign not found';
  end if;
  if p_new_status = 'active' and not v_owner_is_active_founder then
    raise exception 'campaign owner must be an active founder';
  end if;
  if p_new_status = 'active' and not v_owner_verified then
    raise exception 'creator verification is required before approval';
  end if;

  if not (
       (v_from = 'submitted' and p_new_status = 'active')      -- approve
    or (v_from = 'submitted' and p_new_status = 'draft')       -- send back
    or (v_from = 'active' and p_new_status = 'cancelled')      -- takedown
    or (v_from = 'cancelled' and p_new_status = 'active')      -- reinstate
  ) then
    raise exception 'illegal transition % -> %', v_from, p_new_status;
  end if;
  if p_new_status in ('draft', 'cancelled')
     and (p_reason is null or btrim(p_reason) = '') then
    raise exception 'a reason is required for this transition';
  end if;

  -- ── New in 0037: a live campaign must have a Telegram channel ────────────
  if p_new_status = 'active' then
    select t.invite_link into v_existing
      from public.campaign_telegram_channels t
     where t.campaign_id = p_campaign_id;

    -- Reinstating reuses the stored link unless the admin supplies a new one;
    -- a first approval must supply one.
    if v_link is null then
      v_link := v_existing;
    end if;
    if v_link is null then
      raise exception
        'validation: a Telegram invite link is required to activate a campaign';
    end if;
    if not public.is_valid_telegram_invite(v_link) then
      raise exception 'validation: a valid https://t.me/… invite link is required';
    end if;

    insert into public.campaign_telegram_channels (campaign_id, invite_link, set_by)
    values (p_campaign_id, v_link, (select auth.uid()))
    on conflict (campaign_id) do update
      set invite_link = excluded.invite_link,
          set_by      = excluded.set_by;
  elsif v_link is not null then
    -- Reject rather than silently ignore: a link on a send-back/takedown means
    -- the caller misunderstood the API (SQL-006).
    raise exception
      'validation: a Telegram invite link applies only to activation';
  end if;
  -- ────────────────────────────────────────────────────────────────────────

  update public.campaigns c
  set status = p_new_status
  where c.id = p_campaign_id
  returning c.* into v_row;

  insert into public.notifications (user_id, type, title, message, project_id)
  values (
    v_row.owner_id,
    'campaign_status',
    case p_new_status
      when 'active' then 'Campaign approved'
      when 'draft' then 'Campaign returned for edits'
      when 'cancelled' then 'Campaign taken down'
    end,
    case p_new_status
      when 'active' then
        case when v_from = 'cancelled'
          then 'Your campaign "' || v_row.name || '" has been reinstated and is live again.'
          else 'Your campaign "' || v_row.name || '" has been approved and is now live.'
        end
      when 'draft' then
        'Your campaign "' || v_row.name || '" needs changes before it can go live: ' || btrim(p_reason)
      when 'cancelled' then
        'Your campaign "' || v_row.name || '" has been taken down: ' || btrim(p_reason)
    end,
    v_row.id
  );

  perform public._log_admin_action(
    'set_campaign_status',
    'campaigns',
    p_campaign_id,
    jsonb_build_object(
      'from', v_from,
      'to', p_new_status,
      'reason', p_reason,
      'telegram_link', v_link
    )
  );

  return v_row;
end;
$$;

revoke execute on function public.admin_set_campaign_status(
  uuid, public.campaign_status, text, text
) from public, anon;
grant execute on function public.admin_set_campaign_status(
  uuid, public.campaign_status, text, text
) to authenticated;

comment on table public.campaign_telegram_channels is
  'Admin-provisioned private Telegram channel per campaign. Written only by '
  'admin_set_campaign_status / admin_set_campaign_telegram; readable by the '
  'owner, an admin, or a supporter with an active reservation.';
