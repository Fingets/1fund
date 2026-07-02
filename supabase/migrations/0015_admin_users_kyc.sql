-- ════════════════════════════════════════════════════════════════════════════
-- Admin dashboard (A2) — user management, KYC review, suspension enforcement
--
-- 1. admin_review_kyc      — the missing verifier side of submit_kyc (0004):
--                            approve / reject-with-reason, audit-logged. The
--                            0005 trigger mirrors identity_verified → profiles.
-- 2. admin_set_user_status — suspend / reactivate an account, audit-logged.
-- 3. admin_user_emails     — emails live in auth.users (not client-readable);
--                            a narrow admin-only lookup for the users screen.
-- 4. profiles.status finally MEANS something: the six owner-write RLS policies
--    and both user RPCs (create_pledge / submit_kyc) now require an active
--    account. Reads are deliberately untouched (suspended users may still
--    read; per-row status checks on hot public read paths aren't worth it).
--    A suspended user's open session keeps reading until it expires — every
--    WRITE is blocked at the DB; real session revocation is E3 hardening.
-- ════════════════════════════════════════════════════════════════════════════

-- ── 1. KYC review ─────────────────────────────────────────────────────────────
-- Approve: identity + address verified, timestamped, reason cleared. Reject:
-- requires a reason the user will see (kyc_read lets them; submit_kyc lets
-- them re-open a rejected row). Unlike submit_kyc, an admin MAY downgrade a
-- previously verified row — the "never downgrade" rule guards against
-- self-action only. The 0005 trigger propagates identity_verified to the
-- public profile badge either way.
create or replace function admin_review_kyc(
  p_profile_id uuid,
  p_decision   text,
  p_reason     text default null
)
returns kyc_verifications
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row kyc_verifications;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_decision not in ('verified', 'rejected') then
    raise exception 'invalid decision: %', p_decision;
  end if;
  if p_decision = 'rejected' and (p_reason is null or btrim(p_reason) = '') then
    raise exception 'a rejection reason is required';
  end if;

  select * into v_row from kyc_verifications where profile_id = p_profile_id;
  if not found then
    raise exception 'no kyc request for this user';
  end if;
  if not v_row.documents_submitted then
    raise exception 'documents have not been submitted';
  end if;

  if p_decision = 'verified' then
    update kyc_verifications
       set status            = 'verified',
           identity_verified = true,
           address_verified  = true,
           verified_at       = now(),
           rejected_reason   = null
     where profile_id = p_profile_id
     returning * into v_row;
  else
    update kyc_verifications
       set status            = 'rejected',
           identity_verified = false,
           address_verified  = false,
           verified_at       = null,
           rejected_reason   = btrim(p_reason)
     where profile_id = p_profile_id
     returning * into v_row;
  end if;

  insert into notifications (user_id, type, title, message)
  values (
    p_profile_id,
    'kyc_update',
    case p_decision when 'verified' then 'Identity verified' else 'Verification rejected' end,
    case p_decision
      when 'verified' then 'Your identity verification has been approved.'
      else 'Your identity verification was rejected: ' || btrim(p_reason)
    end
  );

  perform _log_admin_action(
    'review_kyc', 'kyc_verifications', v_row.id,
    jsonb_build_object('profile_id', p_profile_id, 'decision', p_decision, 'reason', p_reason)
  );

  return v_row;
end $$;
revoke execute on function admin_review_kyc(uuid, text, text) from public, anon;
grant execute on function admin_review_kyc(uuid, text, text) to authenticated;

-- ── 2. Account status ─────────────────────────────────────────────────────────
-- active ⇄ suspended only ('deleted' is a different, future flow). No self-
-- suspension, no suspending fellow admins (demote via service role first).
create or replace function admin_set_user_status(
  p_profile_id uuid,
  p_status     account_status
)
returns profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row  profiles;
  v_from account_status;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_status not in ('active', 'suspended') then
    raise exception 'invalid status: %', p_status;
  end if;
  if p_profile_id = auth.uid() then
    raise exception 'cannot change your own account status';
  end if;

  select status into v_from from profiles where id = p_profile_id;
  if not found then
    raise exception 'user not found';
  end if;
  perform 1 from profiles where id = p_profile_id and role = 'admin';
  if found then
    raise exception 'cannot change another admin''s status';
  end if;

  update profiles set status = p_status where id = p_profile_id
  returning * into v_row;

  perform _log_admin_action(
    'set_user_status', 'profiles', p_profile_id,
    jsonb_build_object('from', v_from, 'to', p_status)
  );

  return v_row;
end $$;
revoke execute on function admin_set_user_status(uuid, account_status) from public, anon;
grant execute on function admin_set_user_status(uuid, account_status) to authenticated;

-- ── 3. Email lookup ───────────────────────────────────────────────────────────
create or replace function admin_user_emails(p_profile_ids uuid[])
returns table (profile_id uuid, email text)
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
    select u.id, u.email::text
    from auth.users u
    where u.id = any (p_profile_ids);
end $$;
revoke execute on function admin_user_emails(uuid[]) from public, anon;
grant execute on function admin_user_emails(uuid[]) to authenticated;

-- ── 4a. Suspension guard in create_pledge (full 0007 body + guard) ────────────
create or replace function create_pledge(
  p_campaign_id    uuid,
  p_amount         numeric,
  p_reward_tier_id uuid default null
)
returns table (txn_ref text, pledge_id uuid, reward_tier_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_backer      uuid := auth.uid();
  v_tier_id     uuid;
  v_tier_amount numeric;
  v_txn         text;
  v_pledge      uuid;
begin
  if v_backer is null then
    raise exception 'not authenticated';
  end if;
  -- Suspended accounts cannot pledge (A2 suspension enforcement).
  if not exists (select 1 from profiles where id = v_backer and status = 'active') then
    raise exception 'account is suspended';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'invalid pledge amount';
  end if;

  -- Only active campaigns accept pledges.
  perform 1 from campaigns where id = p_campaign_id and status = 'active';
  if not found then
    raise exception 'campaign is not open for pledges';
  end if;

  if p_reward_tier_id is not null then
    -- Explicit tier selection ("Выбрать"): claim THAT tier or fail.
    select amount_uzs into v_tier_amount
    from reward_tiers
    where id = p_reward_tier_id and campaign_id = p_campaign_id;
    if not found then
      raise exception 'reward tier not found for this campaign';
    end if;
    if p_amount < v_tier_amount then
      raise exception 'pledge amount is below the selected reward tier';
    end if;

    -- Atomic claim; the WHERE guard upholds reward_tiers_not_oversold under races.
    update reward_tiers
       set slots_taken = slots_taken + 1
     where id = p_reward_tier_id
       and (quantity_limit is null or slots_taken < quantity_limit);
    if not found then
      raise exception 'selected reward tier is sold out';
    end if;
    v_tier_id := p_reward_tier_id;
  else
    -- Amount-only (legacy): highest-value tier the amount covers with a free slot.
    select id into v_tier_id
    from reward_tiers
    where campaign_id = p_campaign_id
      and amount_uzs <= p_amount
      and (quantity_limit is null or slots_taken < quantity_limit)
    order by amount_uzs desc
    limit 1;

    if v_tier_id is not null then
      update reward_tiers
         set slots_taken = slots_taken + 1
       where id = v_tier_id
         and (quantity_limit is null or slots_taken < quantity_limit);
      if not found then
        v_tier_id := null;
      end if;
    end if;
  end if;

  v_txn := 'TXN-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into pledges (
    backer_id, campaign_id, reward_tier_id, amount,
    status, reward_fulfillment_status, txn_ref
  )
  values (
    v_backer, p_campaign_id, v_tier_id, p_amount,
    'authorized', 'pending', v_txn
  )
  returning id into v_pledge;

  return query select v_txn, v_pledge, v_tier_id;
end;
$$;

grant execute on function create_pledge(uuid, numeric, uuid) to authenticated;

-- ── 4b. Suspension guard in submit_kyc (full 0004 body + guard) ───────────────
create or replace function submit_kyc()
returns kyc_verifications
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row kyc_verifications;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;
  -- Suspended accounts cannot submit KYC (A2 suspension enforcement).
  if not exists (select 1 from profiles where id = v_uid and status = 'active') then
    raise exception 'account is suspended';
  end if;

  insert into kyc_verifications (profile_id, status, documents_submitted, submitted_at)
  values (v_uid, 'pending', true, now())
  on conflict (profile_id) do update
    set documents_submitted = true,
        submitted_at = coalesce(kyc_verifications.submitted_at, now()),
        status = case
          when kyc_verifications.status = 'rejected' then 'pending'::kyc_status
          else kyc_verifications.status
        end
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function submit_kyc() to authenticated;

-- ── 4c. Owner-write policies now require an active account ────────────────────
-- Recreated verbatim from 0001 plus the (select is_active_user()) guard.
-- Public READ policies are untouched, so campaign pages keep working.
drop policy campaigns_write on campaigns;
create policy campaigns_write on campaigns for all to authenticated
  using (auth.uid() = owner_id and (select is_active_user()))
  with check (auth.uid() = owner_id and (select is_active_user()));

drop policy tiers_write on reward_tiers;
create policy tiers_write on reward_tiers for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
         and (select is_active_user()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
              and (select is_active_user()));

drop policy updates_write on campaign_updates;
create policy updates_write on campaign_updates for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
         and (select is_active_user()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
              and (select is_active_user()));

drop policy milestones_write on campaign_milestones;
create policy milestones_write on campaign_milestones for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
         and (select is_active_user()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
              and (select is_active_user()));

drop policy team_write on team_members;
create policy team_write on team_members for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
         and (select is_active_user()))
  with check (exists (select 1 from campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
              and (select is_active_user()));

drop policy pledges_insert on pledges;
create policy pledges_insert on pledges for insert to authenticated
  with check (auth.uid() = backer_id and (select is_active_user()));
