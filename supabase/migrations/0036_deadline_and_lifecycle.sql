-- 0036: Deadline normalization and canonical open-campaign enforcement (PR 2C).
--
-- ── Required decisions (recorded in full in DECISIONS.md ADR-015) ──────────
--
-- 1. Timestamp mapping: create_campaign_v1/update_campaign_v1 (0034/0035)
--    stored `deadline` as `${date}T00:00:00Z` — UTC midnight of the selected
--    calendar date, i.e. 05:00 local time in Uzbekistan (UTC+5). ADR-004
--    ("the campaign remains open through that date" in Asia/Tashkent) was
--    accepted but never implemented at the database level. The selected
--    calendar date itself was always correct (it came straight off the date
--    picker); only its conversion to a stored instant was wrong. This
--    migration reinterprets every existing `deadline` by extracting that
--    same calendar date (read back in UTC, since it was always written at
--    UTC midnight — `(deadline at time zone 'UTC')::date` is timezone-
--    session-safe) and recomputing the stored instant as the start of the
--    NEXT day in Asia/Tashkent — the exclusive upper bound of "open through
--    the selected date". No campaign's intended closing date changes; only
--    the instant that date maps to becomes correct.
-- 2. Transition matrix: unchanged from 0017/0031. Insert: draft/submitted,
--    or active only while the review gate is off. Direct client UPDATE:
--    draft→submitted (gate on) or draft→active (gate off) only.
--    admin_set_campaign_status (unchanged by this migration): submitted→
--    active/draft, active→cancelled, cancelled→active. Settlement
--    (active→successful/ended via admin_settle_campaign) is payment-phase
--    territory (ADR-001) and is deliberately not touched here.
-- 3. Material economic terms: funding_goal and deadline (ADR-006, enforced
--    in update_campaign_v1 since 0035) — reaffirmed, unchanged.
-- 4. Minor edits after submission: everything except funding_goal/deadline
--    remains editable in any status update_campaign_v1 reaches — unchanged.
-- 5. Existing active-but-expired campaigns: this migration does not force a
--    status transition. No settlement/auto-close job exists yet (deferred,
--    ADR-001); an expired-but-still-"active" row is now correctly rejected
--    by every open-campaign write path added below, while its *display*
--    state (already computed client-side from status + deadline, never
--    stored) is unaffected by this change.
--
-- ── Canonical predicate ─────────────────────────────────────────────────────
-- One helper, reused everywhere a write needs to know whether a campaign is
-- currently open, replacing three independent `status = 'active'`-only
-- checks (create_reservation had no deadline check at all; create_pledge and
-- create_xazna_invoice are already unreachable by ordinary clients since
-- 0032, but are updated too for when a future payment-phase program
-- reconsiders them, per ADR-011).

create or replace function public.campaign_deadline_from_date(p_date date)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select ((p_date + 1)::date)::timestamp at time zone 'Asia/Tashkent';
$$;

comment on function public.campaign_deadline_from_date(date) is
  'Maps a founder-selected closing date to the exclusive UTC instant the '
  'campaign closes: midnight of the NEXT day in Asia/Tashkent, so the '
  'campaign stays open through the entire selected local date (ADR-004).';

create or replace function public.is_campaign_open(p_campaign_id uuid)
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
      and c.status = 'active'
      and c.deadline > now()
  );
$$;

revoke execute on function public.campaign_deadline_from_date(date) from public, anon;
revoke execute on function public.is_campaign_open(uuid) from public, anon;
grant execute on function public.campaign_deadline_from_date(date) to authenticated;
grant execute on function public.is_campaign_open(uuid) to authenticated;

comment on function public.is_campaign_open(uuid) is
  'Canonical open-campaign predicate: active status AND deadline not yet '
  'reached. The single source of truth every open-campaign write path uses.';

-- ── One-time data migration: reinterpret existing deadlines ────────────────
update public.campaigns
set deadline = public.campaign_deadline_from_date((deadline at time zone 'UTC')::date)
where deadline = ((deadline at time zone 'UTC')::date)::timestamp at time zone 'UTC';
-- The WHERE clause is a no-op safety guard: it only touches rows whose
-- deadline is still exactly UTC-midnight-of-a-date (the old, buggy
-- convention every row written by 0034/0035 has). Re-running this migration
-- is therefore idempotent — a row already converted no longer matches.

-- ── create_campaign_v1: use the canonical conversion ────────────────────────
create or replace function public.create_campaign_v1(payload jsonb)
returns table (campaign_id uuid, slug text, status public.campaign_status)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid           uuid := auth.uid();
  v_name          text;
  v_short_desc    text;
  v_full_desc     text;
  v_category      text;
  v_funding_goal  numeric;
  v_deadline_date date;
  v_deadline      timestamptz;
  v_video_url     text;
  v_image_urls    jsonb;
  v_tags          jsonb;
  v_risks         text;
  v_reward_tiers  jsonb;
  v_milestones    jsonb;
  v_team_members  jsonb;
  v_status        public.campaign_status;
  v_base_slug     text;
  v_slug          text;
  v_campaign_id   uuid;
  v_popular_count integer;
  v_tier          jsonb;
  v_milestone     jsonb;
  v_member        jsonb;
  v_attempt       integer := 0;
begin
  if v_uid is null then
    raise exception 'forbidden: not authenticated';
  end if;
  if not public.is_founder() then
    raise exception 'forbidden: active founder role required';
  end if;

  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'validation: payload must be a JSON object';
  end if;

  v_name         := btrim(coalesce(payload->>'name', ''));
  v_short_desc   := btrim(coalesce(payload->>'short_description', ''));
  v_full_desc    := nullif(btrim(coalesce(payload->>'full_description', '')), '');
  v_category     := btrim(coalesce(payload->>'category', ''));
  v_video_url    := nullif(btrim(coalesce(payload->>'video_url', '')), '');
  v_risks        := nullif(btrim(coalesce(payload->>'risks', '')), '');
  v_image_urls   := coalesce(payload->'image_urls', '[]'::jsonb);
  v_tags         := coalesce(payload->'tags', '[]'::jsonb);
  v_reward_tiers := coalesce(payload->'reward_tiers', '[]'::jsonb);
  v_milestones   := coalesce(payload->'milestones', '[]'::jsonb);
  v_team_members := coalesce(payload->'team_members', '[]'::jsonb);

  if v_name = '' then
    raise exception 'validation: name is required';
  end if;
  if v_short_desc = '' then
    raise exception 'validation: short description is required';
  end if;
  if v_category = '' then
    raise exception 'validation: category is required';
  end if;
  if v_video_url is not null and v_video_url !~* '^https?://' then
    raise exception 'validation: video URL must be http(s)';
  end if;

  if jsonb_typeof(v_image_urls) <> 'array' then
    raise exception 'validation: image_urls must be an array';
  end if;
  if jsonb_array_length(v_image_urls) > 6 then
    raise exception 'validation: at most 6 images are allowed';
  end if;
  if jsonb_typeof(v_tags) <> 'array' then
    raise exception 'validation: tags must be an array';
  end if;

  begin
    v_funding_goal := (payload->>'funding_goal')::numeric;
  exception when others then
    raise exception 'validation: funding goal must be a number';
  end;
  if v_funding_goal is null or v_funding_goal <= 0 then
    raise exception 'validation: funding goal must be greater than zero';
  end if;

  begin
    v_deadline_date := (payload->>'deadline')::date;
  exception when others then
    raise exception 'validation: deadline must be a valid date';
  end;
  if v_deadline_date is null then
    raise exception 'validation: deadline is required';
  end if;
  v_deadline := public.campaign_deadline_from_date(v_deadline_date);
  if v_deadline <= now() then
    raise exception 'validation: deadline must be in the future';
  end if;

  if jsonb_typeof(v_reward_tiers) <> 'array' then
    raise exception 'validation: reward_tiers must be an array';
  end if;
  if jsonb_array_length(v_reward_tiers) < 1 then
    raise exception 'validation: at least one reward tier is required';
  end if;

  v_popular_count := 0;
  for v_tier in select * from jsonb_array_elements(v_reward_tiers)
  loop
    if btrim(coalesce(v_tier->>'name', '')) = '' then
      raise exception 'validation: reward tier name is required';
    end if;
    if btrim(coalesce(v_tier->>'description', '')) = '' then
      raise exception 'validation: reward tier description is required';
    end if;
    if (v_tier->>'amount_uzs') is null
       or (v_tier->>'amount_uzs')::numeric <= 0 then
      raise exception 'validation: reward tier amount must be greater than zero';
    end if;
    if (v_tier->>'estimated_delivery') is null
       or (v_tier->>'estimated_delivery') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'validation: reward tier estimated delivery must be a valid date';
    end if;
    if v_tier ? 'quantity_limit'
       and v_tier->>'quantity_limit' is not null
       and (v_tier->>'quantity_limit')::integer <= 0 then
      raise exception 'validation: reward tier quantity limit must be greater than zero';
    end if;
    if v_tier->>'telegram_link' is not null
       and btrim(v_tier->>'telegram_link') <> ''
       and v_tier->>'telegram_link' !~* '^https?://' then
      raise exception 'validation: reward tier Telegram link must be http(s)';
    end if;
    if coalesce((v_tier->>'is_popular')::boolean, false) then
      v_popular_count := v_popular_count + 1;
    end if;
  end loop;
  if v_popular_count > 1 then
    raise exception 'validation: only one reward tier may be marked most popular';
  end if;

  if jsonb_typeof(v_milestones) <> 'array' then
    raise exception 'validation: milestones must be an array';
  end if;
  for v_milestone in select * from jsonb_array_elements(v_milestones)
  loop
    if btrim(coalesce(v_milestone->>'title', '')) = '' then
      raise exception 'validation: milestone title is required';
    end if;
    if (v_milestone->>'deadline') is null
       or (v_milestone->>'deadline') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'validation: milestone deadline must be a valid date';
    end if;
  end loop;

  if jsonb_typeof(v_team_members) <> 'array' then
    raise exception 'validation: team_members must be an array';
  end if;
  for v_member in select * from jsonb_array_elements(v_team_members)
  loop
    if btrim(coalesce(v_member->>'name', '')) = '' then
      raise exception 'validation: team member name is required';
    end if;
    if btrim(coalesce(v_member->>'role', '')) = '' then
      raise exception 'validation: team member role is required';
    end if;
  end loop;

  v_status := case
    when public.review_gate_enabled() then 'submitted'::public.campaign_status
    else 'active'::public.campaign_status
  end;

  v_base_slug := trim(both '-' from regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'));
  if v_base_slug = '' then
    v_base_slug := 'campaign';
  end if;
  v_slug := v_base_slug;

  loop
    begin
      insert into public.campaigns (
        owner_id, slug, name, short_description, full_description, category,
        funding_type, funding_goal, deadline, status, video_url, image_urls,
        tags, risks
      ) values (
        v_uid, v_slug, v_name, v_short_desc, v_full_desc, v_category,
        'reward', v_funding_goal, v_deadline, v_status, v_video_url,
        v_image_urls, v_tags, v_risks
      )
      returning id into v_campaign_id;
      exit;
    exception when unique_violation then
      v_attempt := v_attempt + 1;
      if v_attempt > 5 then
        raise exception 'unexpected: could not generate a unique campaign slug';
      end if;
      v_slug := v_base_slug || '-'
        || substr(md5(random()::text || clock_timestamp()::text), 1, 8);
    end;
  end loop;

  insert into public.reward_tiers (
    campaign_id, name, amount_uzs, description, estimated_delivery,
    quantity_limit, is_popular, telegram_link, slots_taken, sort_order
  )
  select
    v_campaign_id, t.name, t.amount_uzs, t.description, t.estimated_delivery,
    t.quantity_limit, coalesce(t.is_popular, false),
    nullif(btrim(coalesce(t.telegram_link, '')), ''), 0, t.ord - 1
  from rows from (
    jsonb_to_recordset(v_reward_tiers) as (
      name text, amount_uzs numeric, description text,
      estimated_delivery date, quantity_limit integer,
      is_popular boolean, telegram_link text
    )
  ) with ordinality as t(
    name, amount_uzs, description, estimated_delivery,
    quantity_limit, is_popular, telegram_link, ord
  );

  insert into public.campaign_milestones (
    campaign_id, title, description, completion, deadline, sort_order
  )
  select
    v_campaign_id, m.title, nullif(btrim(coalesce(m.description, '')), ''),
    0, m.deadline, m.ord - 1
  from rows from (
    jsonb_to_recordset(v_milestones) as (
      title text, description text, deadline date
    )
  ) with ordinality as m(title, description, deadline, ord);

  insert into public.team_members (
    campaign_id, name, role, description, image_url, twitter_url,
    linkedin_url, sort_order
  )
  select
    v_campaign_id, tm.name, tm.role,
    nullif(btrim(coalesce(tm.description, '')), ''), tm.image_url,
    tm.twitter_url, tm.linkedin_url, tm.ord - 1
  from rows from (
    jsonb_to_recordset(v_team_members) as (
      name text, role text, description text, image_url text,
      twitter_url text, linkedin_url text
    )
  ) with ordinality as tm(
    name, role, description, image_url, twitter_url, linkedin_url, ord
  );

  return query select v_campaign_id, v_slug, v_status;
end;
$$;

-- ── update_campaign_v1: use the canonical conversion ────────────────────────
create or replace function public.update_campaign_v1(payload jsonb)
returns table (campaign_id uuid, slug text, updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid                 uuid := auth.uid();
  v_campaign             public.campaigns%rowtype;
  v_campaign_id          uuid;
  v_expected_updated_at  timestamptz;
  v_name                 text;
  v_short_desc           text;
  v_full_desc            text;
  v_category             text;
  v_funding_goal         numeric;
  v_deadline_date        date;
  v_deadline             timestamptz;
  v_video_url            text;
  v_image_urls           jsonb;
  v_tags                 jsonb;
  v_risks                text;
  v_milestones           jsonb;
  v_team_members         jsonb;
  v_milestone            jsonb;
  v_member               jsonb;
  v_completion           integer;
begin
  if v_uid is null then
    raise exception 'forbidden: not authenticated';
  end if;
  if not public.is_founder() then
    raise exception 'forbidden: active founder role required';
  end if;

  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'validation: payload must be a JSON object';
  end if;

  begin
    v_campaign_id := (payload->>'campaign_id')::uuid;
  exception when others then
    raise exception 'validation: campaign_id must be a UUID';
  end;
  if v_campaign_id is null then
    raise exception 'validation: campaign_id is required';
  end if;

  begin
    v_expected_updated_at := (payload->>'expected_updated_at')::timestamptz;
  exception when others then
    raise exception 'validation: expected_updated_at must be a valid timestamp';
  end;
  if v_expected_updated_at is null then
    raise exception 'validation: expected_updated_at is required';
  end if;

  select * into v_campaign
  from public.campaigns
  where id = v_campaign_id
  for update;

  if not found or v_campaign.owner_id <> v_uid then
    raise exception 'forbidden: campaign not found';
  end if;

  if v_campaign.updated_at <> v_expected_updated_at then
    raise exception 'conflict: campaign was updated elsewhere — reload and try again';
  end if;

  v_name         := btrim(coalesce(payload->>'name', ''));
  v_short_desc   := btrim(coalesce(payload->>'short_description', ''));
  v_full_desc    := nullif(btrim(coalesce(payload->>'full_description', '')), '');
  v_category     := btrim(coalesce(payload->>'category', ''));
  v_video_url    := nullif(btrim(coalesce(payload->>'video_url', '')), '');
  v_risks        := nullif(btrim(coalesce(payload->>'risks', '')), '');
  v_image_urls   := coalesce(payload->'image_urls', '[]'::jsonb);
  v_tags         := coalesce(payload->'tags', '[]'::jsonb);
  v_milestones   := coalesce(payload->'milestones', '[]'::jsonb);
  v_team_members := coalesce(payload->'team_members', '[]'::jsonb);

  if v_name = '' then
    raise exception 'validation: name is required';
  end if;
  if v_short_desc = '' then
    raise exception 'validation: short description is required';
  end if;
  if v_category = '' then
    raise exception 'validation: category is required';
  end if;
  if v_video_url is not null and v_video_url !~* '^https?://' then
    raise exception 'validation: video URL must be http(s)';
  end if;

  if jsonb_typeof(v_image_urls) <> 'array' then
    raise exception 'validation: image_urls must be an array';
  end if;
  if jsonb_array_length(v_image_urls) > 6 then
    raise exception 'validation: at most 6 images are allowed';
  end if;
  if jsonb_typeof(v_tags) <> 'array' then
    raise exception 'validation: tags must be an array';
  end if;

  begin
    v_funding_goal := (payload->>'funding_goal')::numeric;
  exception when others then
    raise exception 'validation: funding goal must be a number';
  end;
  if v_funding_goal is null or v_funding_goal <= 0 then
    raise exception 'validation: funding goal must be greater than zero';
  end if;

  begin
    v_deadline_date := (payload->>'deadline')::date;
  exception when others then
    raise exception 'validation: deadline must be a valid date';
  end;
  if v_deadline_date is null then
    raise exception 'validation: deadline is required';
  end if;
  v_deadline := public.campaign_deadline_from_date(v_deadline_date);
  if v_campaign.status = 'draft' and v_deadline <= now() then
    raise exception 'validation: deadline must be in the future';
  end if;

  -- Economic-term lock: outside draft, these two fields must round-trip
  -- unchanged. Rejected outright rather than silently kept, so a stale UI or
  -- a direct API attempt is visible instead of quietly no-op'd.
  if v_campaign.status <> 'draft' then
    if v_funding_goal <> v_campaign.funding_goal then
      raise exception 'validation: funding goal cannot be changed after submission';
    end if;
    if v_deadline <> v_campaign.deadline then
      raise exception 'validation: deadline cannot be changed after submission';
    end if;
  end if;

  if jsonb_typeof(v_milestones) <> 'array' then
    raise exception 'validation: milestones must be an array';
  end if;
  for v_milestone in select * from jsonb_array_elements(v_milestones)
  loop
    if btrim(coalesce(v_milestone->>'title', '')) = '' then
      raise exception 'validation: milestone title is required';
    end if;
    if (v_milestone->>'deadline') is null
       or (v_milestone->>'deadline') !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'validation: milestone deadline must be a valid date';
    end if;
    if v_milestone ? 'completion' and v_milestone->>'completion' is not null then
      begin
        v_completion := (v_milestone->>'completion')::integer;
      exception when others then
        raise exception 'validation: milestone completion must be a number';
      end;
      if v_completion < 0 or v_completion > 100 then
        raise exception 'validation: milestone completion must be between 0 and 100';
      end if;
    end if;
  end loop;

  if jsonb_typeof(v_team_members) <> 'array' then
    raise exception 'validation: team_members must be an array';
  end if;
  for v_member in select * from jsonb_array_elements(v_team_members)
  loop
    if btrim(coalesce(v_member->>'name', '')) = '' then
      raise exception 'validation: team member name is required';
    end if;
    if btrim(coalesce(v_member->>'role', '')) = '' then
      raise exception 'validation: team member role is required';
    end if;
  end loop;

  update public.campaigns
  set name              = v_name,
      short_description = v_short_desc,
      full_description  = v_full_desc,
      category          = v_category,
      funding_goal      = v_funding_goal,
      deadline          = v_deadline,
      video_url         = v_video_url,
      image_urls        = v_image_urls,
      tags              = v_tags,
      risks             = v_risks
  where id = v_campaign_id;

  delete from public.team_members where team_members.campaign_id = v_campaign_id;
  insert into public.team_members (
    campaign_id, name, role, description, image_url, twitter_url,
    linkedin_url, sort_order
  )
  select
    v_campaign_id, tm.name, tm.role,
    nullif(btrim(coalesce(tm.description, '')), ''), tm.image_url,
    tm.twitter_url, tm.linkedin_url, tm.ord - 1
  from rows from (
    jsonb_to_recordset(v_team_members) as (
      name text, role text, description text, image_url text,
      twitter_url text, linkedin_url text
    )
  ) with ordinality as tm(
    name, role, description, image_url, twitter_url, linkedin_url, ord
  );

  delete from public.campaign_milestones where campaign_milestones.campaign_id = v_campaign_id;
  insert into public.campaign_milestones (
    campaign_id, title, description, completion, deadline, sort_order
  )
  select
    v_campaign_id, m.title, nullif(btrim(coalesce(m.description, '')), ''),
    coalesce(m.completion, 0), m.deadline, m.ord - 1
  from rows from (
    jsonb_to_recordset(v_milestones) as (
      title text, description text, completion integer, deadline date
    )
  ) with ordinality as m(title, description, completion, deadline, ord);

  return query
    select v_campaign_id, v_campaign.slug, c.updated_at
    from public.campaigns c
    where c.id = v_campaign_id;
end;
$$;

-- ── create_reservation: enforce the canonical open predicate ───────────────
-- Previously checked status = 'active' only — a campaign past its deadline
-- but not yet closed by any settlement job could still accept reservations.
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
  where p.id = v_supporter
  for share of p;
  if not found or not public.is_active_user() then
    raise exception 'account is suspended';
  end if;
  if not public.is_supporter() then
    raise exception 'supporter role required';
  end if;

  if p_intended_amount is null or p_intended_amount <= 0 then
    raise exception 'invalid reservation amount';
  end if;
  if p_intended_amount > 10000000000 then
    raise exception 'reservation amount is too large';
  end if;

  perform 1
  from public.campaigns c
  where c.id = p_campaign_id
    and c.status = 'active'
    and c.deadline > now()
  for share of c;
  if not found then
    raise exception 'campaign is not open for reservations';
  end if;

  perform 1
  from public.campaigns c
  where c.id = p_campaign_id
    and c.owner_id = v_supporter;
  if found then
    raise exception 'owners cannot reserve interest in their own campaign';
  end if;

  if p_reward_tier_id is not null then
    select t.amount_uzs
    into v_tier_amount
    from public.reward_tiers t
    where t.id = p_reward_tier_id
      and t.campaign_id = p_campaign_id
    for share of t;
    if not found then
      raise exception 'reward tier not found for this campaign';
    end if;
    if p_intended_amount < v_tier_amount then
      raise exception 'reservation amount is below the selected reward tier';
    end if;
  end if;

  v_ref := 'RSV-' || upper(
    substr(md5(random()::text || clock_timestamp()::text), 1, 10)
  );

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
  returning reservation.id, reservation.reservation_ref
  into v_id, v_ref;

  return query select v_ref, v_id, p_reward_tier_id;
end;
$$;

revoke execute on function public.create_reservation(uuid, numeric, uuid, text) from public, anon;
grant execute on function public.create_reservation(uuid, numeric, uuid, text) to authenticated;

-- ── create_xazna_invoice: enforce the canonical open predicate too ─────────
-- Dormant (execute revoked from every ordinary role since 0032) but updated
-- for consistency, so a future payment-phase program re-granting it inherits
-- the deadline check rather than reintroducing this gap.
create or replace function create_xazna_invoice(
  p_campaign_id    uuid,
  p_amount_minor   bigint,
  p_reward_tier_id uuid default null,
  p_ttl_minutes    integer default 60
)
returns table (
  invoice      text,
  invoice_id   uuid,
  amount_minor bigint,
  expires_at   timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_supporter   uuid := auth.uid();
  v_tier_amount numeric;
  v_invoice     text;
  v_id          uuid;
  v_expires     timestamptz;
  v_campaign    text;
begin
  if v_supporter is null then
    raise exception 'not authenticated';
  end if;
  if not exists (select 1 from profiles where id = v_supporter and status = 'active') then
    raise exception 'account is suspended';
  end if;
  if p_amount_minor is null or p_amount_minor <= 0 then
    raise exception 'invalid payment amount';
  end if;
  if p_amount_minor % 100 <> 0 then
    raise exception 'amount must be a whole number of sums';
  end if;
  if p_ttl_minutes is null or p_ttl_minutes <= 0 or p_ttl_minutes > 1440 then
    raise exception 'invalid invoice ttl';
  end if;

  select name into v_campaign from campaigns
   where id = p_campaign_id and status = 'active' and deadline > now();
  if not found then
    raise exception 'campaign is not open for payments';
  end if;

  perform 1 from campaigns where id = p_campaign_id and owner_id = v_supporter;
  if found then
    raise exception 'owners cannot pay into their own campaign';
  end if;

  if p_reward_tier_id is not null then
    select amount_uzs into v_tier_amount
      from reward_tiers
     where id = p_reward_tier_id and campaign_id = p_campaign_id;
    if not found then
      raise exception 'reward tier not found for this campaign';
    end if;
    if p_amount_minor < (v_tier_amount * 100)::bigint then
      raise exception 'payment amount is below the selected reward tier';
    end if;
  end if;

  update xazna_invoices
     set status = 'cancelled'
   where supporter_id = v_supporter
     and campaign_id = p_campaign_id
     and status = 'created';

  v_invoice := 'INV' || replace(gen_random_uuid()::text, '-', '');
  v_expires := now() + make_interval(mins => p_ttl_minutes);

  insert into xazna_invoices (
    invoice, campaign_id, supporter_id, reward_tier_id,
    amount_minor, description, expires_at
  )
  values (
    v_invoice, p_campaign_id, v_supporter, p_reward_tier_id,
    p_amount_minor, v_campaign, v_expires
  )
  returning id into v_id;

  return query select v_invoice, v_id, p_amount_minor, v_expires;
end;
$$;

revoke execute on function create_xazna_invoice(uuid, bigint, uuid, integer) from public, anon, authenticated;
