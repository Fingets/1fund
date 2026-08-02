-- 0035: Transactional campaign editing with optimistic concurrency (PR 2B).
--
-- update_campaign_v1 replaces the multi-request client flow in
-- services/campaign-service.ts#updateCampaign (a campaign UPDATE, then a
-- team_members DELETE+INSERT, then a campaign_milestones DELETE+INSERT, as
-- four separate round trips with no concurrency check) with one atomic,
-- version-checked database operation. As with create_campaign_v1 (0034),
-- atomicity is inherent to a PL/pgSQL function's writes being part of the
-- calling transaction — a mid-way exception undoes everything, so a team
-- wipe can never survive a failed milestone insert.
--
-- Concurrency: reuses campaigns.updated_at (already trigger-maintained) as
-- the optimistic-concurrency token instead of adding a new version column.
-- The caller must echo back the exact updated_at string it last read; the
-- campaign row is locked with SELECT ... FOR UPDATE before comparing, so two
-- concurrent edits cannot both pass the check — the second blocks until the
-- first commits, then correctly observes the new updated_at and conflicts.
--
-- Economic-term lock (ADR-006 / LIFE-006, "current approved policy"):
-- funding_goal and deadline may only change while the campaign is 'draft'.
-- Outside draft, submitting a different value is rejected outright (not
-- silently ignored) so a bug or bypass attempt is visible, not swallowed.
-- Category, name, descriptions, media, tags, risks, team, and milestones
-- remain editable in every state that reaches this RPC — reward tiers are
-- untouched here (edited separately on the Rewards tab, per the existing
-- design) and campaign lifecycle transitions themselves are unchanged.
--
-- Error taxonomy (message prefix the client pattern-matches on):
--   'forbidden: ...' - not authenticated / not an active founder / not the
--                       owner / campaign not found (deliberately merged so a
--                       direct API probe can't distinguish "doesn't exist"
--                       from "exists but isn't yours")
--   'validation: ...' - payload failed a business-rule check, including the
--                       economic-term lock
--   'conflict: ...'   - expected_updated_at did not match the current row
--   anything else      - unexpected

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

  -- Lock the row before comparing versions so two concurrent edits cannot
  -- both observe the same "current" updated_at.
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
    v_deadline := ((payload->>'deadline') || 'T00:00:00Z')::timestamptz;
  exception when others then
    raise exception 'validation: deadline must be a valid date';
  end;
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

revoke execute on function public.update_campaign_v1(jsonb) from public, anon;
grant execute on function public.update_campaign_v1(jsonb) to authenticated;
