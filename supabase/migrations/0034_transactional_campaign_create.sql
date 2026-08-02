-- 0034: Transactional campaign creation (PR 2A).
--
-- create_campaign_v1 replaces the multi-request client flow in
-- services/campaign-service.ts#createCampaign (separate campaign / reward-tier
-- / milestone / team-member inserts, with a best-effort DELETE "rollback" of
-- the campaign row if a later insert failed) with one atomic, validated
-- database operation.
--
-- Atomicity is inherent, not hand-rolled: a PL/pgSQL function's writes are
-- part of the calling statement's transaction, so any exception raised here —
-- validation or a raw constraint violation — undoes every write the function
-- made. The old best-effort DELETE rollback is structurally unnecessary and
-- is removed from the client.
--
-- Error taxonomy (message prefix the client pattern-matches on):
--   'forbidden: ...'  - not authenticated / not an active founder
--   'validation: ...' - payload failed a business-rule check (full payload is
--                        validated before any row is written)
--   anything else      - unexpected (should not normally happen; surfaced to
--                        the client as a generic failure, never partial data)
--
-- Direct campaigns_write / tiers_write / milestones_write / team_write INSERT
-- grants (0001, role-checked in 0031) are intentionally left reachable: they
-- remain the write path for the still-direct-write edit flow
-- (services/campaign-service.ts#updateCampaign, and reward-tier management —
-- both out of scope for this migration) and a founder inserting their own
-- campaign row directly was already RLS-safe before this change. Only the
-- app's create flow is migrated to the atomic path; see DECISIONS.md ADR-013.
--
-- "Audit event" scope: this repo's only audit trail (admin_audit_log) records
-- ADMIN actions (OPS-001/OPS-002), not founder self-service writes. Campaign
-- creation already carries owner_id + created_at on the row itself, which is
-- sufficient traceability for a founder's own action; no new audit table is
-- introduced here — see ADR-013.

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
    -- Mirrors the client's existing UTC-midnight convention exactly
    -- (`${deadline}T00:00:00Z`) — changing that convention is its own
    -- roadmap task (ADR-004) and out of scope here.
    v_deadline := ((payload->>'deadline') || 'T00:00:00Z')::timestamptz;
  exception when others then
    raise exception 'validation: deadline must be a valid date';
  end;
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

revoke execute on function public.create_campaign_v1(jsonb) from public, anon;
grant execute on function public.create_campaign_v1(jsonb) to authenticated;
