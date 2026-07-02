-- ════════════════════════════════════════════════════════════════════════════
-- Admin dashboard (A3) — campaign moderation: review gate, takedown, settings
--
-- The review gate ships ENABLED (product decision): founder campaigns are
-- created as 'submitted' and an admin approves them to 'active' from the
-- moderation queue. The gate is a platform_settings flag so operators can
-- turn it off without a deploy.
--
-- Moderation vs settlement: this migration owns the MODERATION transitions
-- (submitted→active/draft, active→cancelled, cancelled→active). Settlement
-- transitions (active→successful/ended) belong to admin_settle_campaign (A4)
-- and are rejected here.
-- ════════════════════════════════════════════════════════════════════════════

-- ── 1. Platform settings ──────────────────────────────────────────────────────
create table platform_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table platform_settings enable row level security;
-- Founders read the gate flag at create time; no client writes (admin RPC only).
create policy settings_read on platform_settings
  for select to authenticated using (true);

insert into platform_settings (key, value) values
  ('review_gate_enabled', 'true'::jsonb),
  ('platform_fee_rate',   '0.07'::jsonb);

create or replace function admin_update_setting(p_key text, p_value jsonb)
returns platform_settings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row platform_settings;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_key = 'review_gate_enabled' then
    if jsonb_typeof(p_value) <> 'boolean' then
      raise exception 'review_gate_enabled must be a boolean';
    end if;
  elsif p_key = 'platform_fee_rate' then
    if jsonb_typeof(p_value) <> 'number'
       or (p_value)::text::numeric not between 0 and 0.5 then
      raise exception 'platform_fee_rate must be a number between 0 and 0.5';
    end if;
  else
    raise exception 'unknown setting: %', p_key;
  end if;

  update platform_settings
     set value = p_value, updated_at = now()
   where key = p_key
   returning * into v_row;

  perform _log_admin_action(
    'update_setting', 'platform_settings', null,
    jsonb_build_object('key', p_key, 'value', p_value)
  );
  return v_row;
end $$;
revoke execute on function admin_update_setting(text, jsonb) from public, anon;
grant execute on function admin_update_setting(text, jsonb) to authenticated;

-- Internal helper (also used by the tamper-guard trigger below).
create or replace function review_gate_enabled()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
    (select value = 'true'::jsonb from platform_settings where key = 'review_gate_enabled'),
    false
  );
$$;
revoke execute on function review_gate_enabled() from public;
grant execute on function review_gate_enabled() to authenticated, anon;

-- ── 2. Moderation transitions ─────────────────────────────────────────────────
create or replace function admin_set_campaign_status(
  p_campaign_id uuid,
  p_new_status  campaign_status,
  p_reason      text default null
)
returns campaigns
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row  campaigns;
  v_from campaign_status;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;

  select status into v_from from campaigns where id = p_campaign_id;
  if not found then
    raise exception 'campaign not found';
  end if;

  -- Legal moderation transitions only.
  if not (
       (v_from = 'submitted' and p_new_status = 'active')      -- approve
    or (v_from = 'submitted' and p_new_status = 'draft')       -- send back
    or (v_from = 'active'    and p_new_status = 'cancelled')   -- takedown
    or (v_from = 'cancelled' and p_new_status = 'active')      -- reinstate
  ) then
    raise exception 'illegal transition % -> %', v_from, p_new_status;
  end if;
  if p_new_status in ('draft', 'cancelled')
     and (p_reason is null or btrim(p_reason) = '') then
    raise exception 'a reason is required for this transition';
  end if;

  update campaigns set status = p_new_status where id = p_campaign_id
  returning * into v_row;

  insert into notifications (user_id, type, title, message, project_id)
  values (
    v_row.owner_id,
    'campaign_status',
    case p_new_status
      when 'active'    then 'Campaign approved'
      when 'draft'     then 'Campaign returned for edits'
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

  perform _log_admin_action(
    'set_campaign_status', 'campaigns', p_campaign_id,
    jsonb_build_object('from', v_from, 'to', p_new_status, 'reason', p_reason)
  );

  return v_row;
end $$;
revoke execute on function admin_set_campaign_status(uuid, campaign_status, text) from public, anon;
grant execute on function admin_set_campaign_status(uuid, campaign_status, text) to authenticated;

-- ── 3. Owner status-tampering guard ───────────────────────────────────────────
-- campaigns_write is FOR ALL, so without this an owner could set any status
-- (e.g. self-approve past the gate). Client roles may only: INSERT as
-- draft/submitted (or active while the gate is off), and UPDATE the status
-- along draft→submitted (gate on) / draft→active (gate off) or keep it.
-- SECURITY DEFINER paths (admin RPCs run as the function owner) and the
-- service role skip the guard — current_user is only 'authenticated'/'anon'
-- for direct PostgREST DML.
create or replace function enforce_campaign_status_by_owner()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.status in ('draft', 'submitted')
       or (new.status = 'active' and not review_gate_enabled()) then
      return new;
    end if;
    raise exception 'campaigns cannot be created with status %', new.status;
  end if;

  -- UPDATE
  if new.status = old.status then
    return new;
  end if;
  if old.status = 'draft' and new.status = 'submitted' and review_gate_enabled() then
    return new;
  end if;
  if old.status = 'draft' and new.status = 'active' and not review_gate_enabled() then
    return new;
  end if;
  raise exception 'status change % -> % is not allowed', old.status, new.status;
end $$;

drop trigger if exists trg_campaigns_status_guard on campaigns;
create trigger trg_campaigns_status_guard
  before insert or update of status on campaigns
  for each row execute function enforce_campaign_status_by_owner();

-- ── 4. Updates moderation ─────────────────────────────────────────────────────
create or replace function admin_delete_campaign_update(
  p_update_id uuid,
  p_reason    text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row campaign_updates;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_reason is null or btrim(p_reason) = '' then
    raise exception 'a reason is required';
  end if;

  select * into v_row from campaign_updates where id = p_update_id;
  if not found then
    raise exception 'update not found';
  end if;

  delete from campaign_updates where id = p_update_id;

  -- Snapshot the deleted content into the audit trail.
  perform _log_admin_action(
    'delete_campaign_update', 'campaign_updates', p_update_id,
    jsonb_build_object(
      'campaign_id', v_row.campaign_id,
      'title', v_row.title,
      'body', v_row.body,
      'reason', btrim(p_reason)
    )
  );
end $$;
revoke execute on function admin_delete_campaign_update(uuid, text) from public, anon;
grant execute on function admin_delete_campaign_update(uuid, text) to authenticated;

-- ── 5. Testimonials curation ──────────────────────────────────────────────────
-- The one plain-RLS admin write surface: landing content curation has no
-- financial invariants. FOR ALL = admins see unpublished rows + full CRUD.
create policy testimonials_admin_all on testimonials
  for all to authenticated
  using ((select is_admin()))
  with check ((select is_admin()));
