-- 0030: Immutable reservation-time presentation snapshots.
--
-- Migration 0029 introduced a narrow relationship-scoped projection so a
-- supporter can still recognize their own reservation after a campaign is
-- taken down. Reading the live campaign/tier labels through that projection,
-- however, would let later edits to private content cross the campaign RLS
-- boundary. Capture only the display fields the reservation surfaces need and
-- serve those immutable values instead.

alter table public.campaign_reservations
  add column campaign_slug_snapshot text,
  add column campaign_name_snapshot text,
  add column campaign_category_snapshot text,
  add column campaign_funding_goal_snapshot numeric(14,2),
  add column reward_tier_id_snapshot uuid,
  add column reward_tier_name_snapshot text,
  add column reward_tier_description_snapshot text,
  add column reward_tier_estimated_delivery_snapshot date,
  add column reward_tier_amount_uzs_snapshot numeric(14,2),
  add column display_snapshot_captured_at timestamptz not null default now();

-- A campaign with reservation history must be retired through lifecycle state,
-- not physically deleted along with the supporter's record.
alter table public.campaign_reservations
  drop constraint campaign_reservations_campaign_id_fkey,
  add constraint campaign_reservations_campaign_id_fkey
    foreign key (campaign_id) references public.campaigns(id) on delete restrict;

-- Browser callers read their RLS-scoped rows but mutate reservations only
-- through the validated SECURITY DEFINER RPCs. Explicit DML revocation also
-- prevents a rejected direct INSERT from reaching the BEFORE INSERT snapshot
-- trigger and acquiring source-row locks before RLS rejects it.
revoke select, insert, update, delete on table public.campaign_reservations
  from public, anon, authenticated;
grant select on table public.campaign_reservations to authenticated, service_role;
grant insert, update, delete on table public.campaign_reservations to service_role;

-- Every new reservation receives its display snapshot before uniqueness is
-- checked. This also populates EXCLUDED for create_reservation's re-reserve
-- upsert, allowing that explicit new acceptance to refresh the snapshot.
create or replace function public.capture_reservation_display_snapshot()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select
    c.slug,
    c.name,
    c.category,
    c.funding_goal
  into
    new.campaign_slug_snapshot,
    new.campaign_name_snapshot,
    new.campaign_category_snapshot,
    new.campaign_funding_goal_snapshot
  from public.campaigns c
  where c.id = new.campaign_id
  for share of c;

  if not found then
    raise exception 'campaign not found for reservation snapshot'
      using errcode = '23503';
  end if;

  if new.reward_tier_id is null then
    new.reward_tier_id_snapshot := null;
    new.reward_tier_name_snapshot := null;
    new.reward_tier_description_snapshot := null;
    new.reward_tier_estimated_delivery_snapshot := null;
    new.reward_tier_amount_uzs_snapshot := null;
  else
    new.reward_tier_id_snapshot := new.reward_tier_id;
    select
      t.name,
      t.description,
      t.estimated_delivery,
      t.amount_uzs
    into
      new.reward_tier_name_snapshot,
      new.reward_tier_description_snapshot,
      new.reward_tier_estimated_delivery_snapshot,
      new.reward_tier_amount_uzs_snapshot
    from public.reward_tiers t
    where t.id = new.reward_tier_id
      and t.campaign_id = new.campaign_id
    for share of t;

    if not found then
      raise exception 'reward tier not found for reservation campaign'
        using errcode = '23503';
    end if;
  end if;

  new.display_snapshot_captured_at := now();
  return new;
end;
$$;

revoke execute on function public.capture_reservation_display_snapshot()
  from public, anon, authenticated;

create trigger trg_campaign_reservations_display_snapshot
  before insert on public.campaign_reservations
  for each row execute function public.capture_reservation_display_snapshot();

-- Existing rows cannot be reconstructed historically, so freeze the current
-- labels once during rollout. Subsequent private edits cannot change them.
-- Avoid making the backfill look like a supporter-initiated reservation edit.
alter table public.campaign_reservations
  disable trigger trg_campaign_reservations_updated;

update public.campaign_reservations r
set
  campaign_slug_snapshot = c.slug,
  campaign_name_snapshot = c.name,
  campaign_category_snapshot = c.category,
  campaign_funding_goal_snapshot = c.funding_goal
from public.campaigns c
where c.id = r.campaign_id;

update public.campaign_reservations r
set
  reward_tier_id_snapshot = r.reward_tier_id,
  reward_tier_name_snapshot = t.name,
  reward_tier_description_snapshot = t.description,
  reward_tier_estimated_delivery_snapshot = t.estimated_delivery,
  reward_tier_amount_uzs_snapshot = t.amount_uzs
from public.reward_tiers t
where t.id = r.reward_tier_id
  and t.campaign_id = r.campaign_id;

alter table public.campaign_reservations
  enable trigger trg_campaign_reservations_updated;

alter table public.campaign_reservations
  alter column campaign_slug_snapshot set not null,
  alter column campaign_name_snapshot set not null,
  alter column campaign_funding_goal_snapshot set not null,
  add constraint campaign_reservations_reward_snapshot_complete check (
    (reward_tier_id is null or reward_tier_id = reward_tier_id_snapshot)
    and (
      (
        reward_tier_id_snapshot is null
        and reward_tier_name_snapshot is null
        and reward_tier_description_snapshot is null
        and reward_tier_estimated_delivery_snapshot is null
        and reward_tier_amount_uzs_snapshot is null
      )
      or
      (
        reward_tier_id_snapshot is not null
        and reward_tier_name_snapshot is not null
        and reward_tier_description_snapshot is not null
        and reward_tier_estimated_delivery_snapshot is not null
        and reward_tier_amount_uzs_snapshot > 0
      )
    )
  );

comment on column public.campaign_reservations.campaign_name_snapshot is
  'Campaign display name captured when the reservation was created/refreshed.';
comment on column public.campaign_reservations.display_snapshot_captured_at is
  'Time the reservation display snapshot was captured or explicitly refreshed.';

-- Keep 0022's validation/anti-inflation behavior while copying the trigger-
-- populated EXCLUDED snapshot into an existing active reservation on an
-- explicit re-reserve. Cancellation updates never refresh historical terms.
create or replace function public.create_reservation(
  p_campaign_id uuid,
  p_intended_amount numeric,
  p_reward_tier_id uuid default null,
  p_note text default null
)
returns table (reservation_ref text, reservation_id uuid, reward_tier_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_supporter uuid := auth.uid();
  v_tier_amount numeric;
  v_ref text;
  v_id uuid;
begin
  if v_supporter is null then
    raise exception 'not authenticated';
  end if;
  perform 1
  from public.profiles p
  where p.id = v_supporter and p.status = 'active'
  for share of p;
  if not found then
    raise exception 'account is suspended';
  end if;
  if p_intended_amount is null or p_intended_amount <= 0 then
    raise exception 'invalid reservation amount';
  end if;
  if p_intended_amount > 10000000000 then
    raise exception 'reservation amount is too large';
  end if;

  perform 1
  from public.campaigns c
  where c.id = p_campaign_id and c.status = 'active'
  for share of c;
  if not found then
    raise exception 'campaign is not open for reservations';
  end if;

  perform 1
  from public.campaigns c
  where c.id = p_campaign_id and c.owner_id = v_supporter;
  if found then
    raise exception 'owners cannot reserve interest in their own campaign';
  end if;

  if p_reward_tier_id is not null then
    select t.amount_uzs
    into v_tier_amount
    from public.reward_tiers t
    where t.id = p_reward_tier_id and t.campaign_id = p_campaign_id
    for share of t;
    if not found then
      raise exception 'reward tier not found for this campaign';
    end if;
    if p_intended_amount < v_tier_amount then
      raise exception 'reservation amount is below the selected reward tier';
    end if;
  end if;

  v_ref := 'RSV-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 10));

  insert into public.campaign_reservations as reservation (
    reservation_ref, campaign_id, supporter_id, reward_tier_id,
    intended_amount, note
  )
  values (
    v_ref, p_campaign_id, v_supporter, p_reward_tier_id,
    p_intended_amount, nullif(btrim(p_note), '')
  )
  on conflict (campaign_id, supporter_id) where status = 'active'
  do update set
    intended_amount = excluded.intended_amount,
    reward_tier_id = excluded.reward_tier_id,
    note = coalesce(excluded.note, reservation.note),
    campaign_slug_snapshot = excluded.campaign_slug_snapshot,
    campaign_name_snapshot = excluded.campaign_name_snapshot,
    campaign_category_snapshot = excluded.campaign_category_snapshot,
    campaign_funding_goal_snapshot = excluded.campaign_funding_goal_snapshot,
    reward_tier_id_snapshot = excluded.reward_tier_id_snapshot,
    reward_tier_name_snapshot = excluded.reward_tier_name_snapshot,
    reward_tier_description_snapshot = excluded.reward_tier_description_snapshot,
    reward_tier_estimated_delivery_snapshot = excluded.reward_tier_estimated_delivery_snapshot,
    reward_tier_amount_uzs_snapshot = excluded.reward_tier_amount_uzs_snapshot,
    display_snapshot_captured_at = excluded.display_snapshot_captured_at,
    updated_at = now()
  returning
    reservation.id,
    reservation.reservation_ref
  into v_id, v_ref;

  return query select v_ref, v_id, p_reward_tier_id;
end;
$$;

revoke execute on function public.create_reservation(uuid, numeric, uuid, text)
  from public, anon;
grant execute on function public.create_reservation(uuid, numeric, uuid, text)
  to authenticated;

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
    r.campaign_id,
    r.campaign_slug_snapshot,
    r.campaign_name_snapshot,
    r.campaign_category_snapshot,
    c.status,
    r.campaign_funding_goal_snapshot,
    r.reward_tier_id_snapshot,
    r.reward_tier_name_snapshot,
    r.reward_tier_description_snapshot,
    r.reward_tier_estimated_delivery_snapshot,
    r.reward_tier_amount_uzs_snapshot,
    case
      when r.status = 'active'
       and c.status in ('active', 'successful', 'ended')
      then t.telegram_link
      else null
    end
  from public.campaign_reservations r
  join public.campaigns c on c.id = r.campaign_id
  left join public.reward_tiers t
    on t.id = r.reward_tier_id
   and t.campaign_id = r.campaign_id
  where r.supporter_id = auth.uid();
$$;

revoke execute on function public.supporter_reservation_display_rows()
  from public, anon, authenticated;
grant execute on function public.supporter_reservation_display_rows()
  to authenticated;

comment on function public.supporter_reservation_display_rows() is
  'Immutable reservation-time campaign/reward presentation for the caller''s '
  'own reservations. Only a current live tier invite is read from live rows.';
