-- ════════════════════════════════════════════════════════════════════════════
-- Admin dashboard (A4) — money operations: settlement, payouts, refunds
--
-- Payments are not wired yet (E3), so these RPCs manage the RECORDED money
-- state: the all-or-nothing settlement bookkeeping, the payout pipeline, and
-- the refund pipeline. admin_settle_campaign mirrors the semantics E3-PLAN.md
-- designs for the automated settle_due_campaigns() engine (idempotency via
-- payouts.campaign_id / refunds.pledge_id UNIQUE + status guards), so the
-- pg_cron engine can replace the manual trigger without rework.
--
-- Fee: the public copy (landing, terms, payout tracker) says 7%; 0001's 5%
-- column default was the known-stale outlier. The settle RPC reads the rate
-- from platform_settings (admin-editable, seeded 0.07 in 0017); the column
-- default is aligned here for good measure.
-- ════════════════════════════════════════════════════════════════════════════

alter table payouts alter column platform_fee_rate set default 0.0700;

-- ── 1. All-or-nothing settlement (manual, admin-triggered) ────────────────────
create or replace function admin_settle_campaign(p_campaign_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_campaign campaigns;
  v_gross    numeric;
  v_rate     numeric;
  v_fee      numeric;
  v_net      numeric;
  v_refunds  integer := 0;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;

  select * into v_campaign from campaigns where id = p_campaign_id;
  if not found then
    raise exception 'campaign not found';
  end if;
  if v_campaign.status <> 'active' then
    raise exception 'campaign is not active (status: %)', v_campaign.status;
  end if;
  if v_campaign.deadline >= now() then
    raise exception 'campaign deadline has not passed yet';
  end if;

  select coalesce(sum(amount), 0) into v_gross
  from pledges
  where campaign_id = p_campaign_id and status in ('authorized', 'captured');

  if v_gross >= v_campaign.funding_goal then
    -- ── Goal met: successful + payout ─────────────────────────────────────
    select coalesce((value)::text::numeric, 0.07) into v_rate
    from platform_settings where key = 'platform_fee_rate';
    v_rate := coalesce(v_rate, 0.07);
    v_fee  := round(v_gross * v_rate, 2);
    v_net  := v_gross - v_fee;

    update campaigns set status = 'successful' where id = p_campaign_id;

    -- Success ⇒ pledges are captured at settlement (campaign_stats counts
    -- authorized + captured, so displayed totals don't move).
    update pledges set status = 'captured'
    where campaign_id = p_campaign_id and status = 'authorized';

    insert into payouts (
      campaign_id, creator_id, gross_amount,
      platform_fee_rate, platform_fee_amount, net_amount,
      status, settled_at
    )
    values (
      p_campaign_id, v_campaign.owner_id, v_gross,
      v_rate, v_fee, v_net,
      'processing', now()
    );

    insert into notifications (user_id, type, title, message, project_id)
    values (
      v_campaign.owner_id, 'campaign_status',
      'Campaign successful',
      'Congratulations — "' || v_campaign.name || '" reached its goal! Your payout is being processed.',
      p_campaign_id
    );

    perform _log_admin_action(
      'settle_campaign', 'campaigns', p_campaign_id,
      jsonb_build_object('outcome', 'successful', 'gross', v_gross,
                         'fee_rate', v_rate, 'fee', v_fee, 'net', v_net)
    );

    return jsonb_build_object('outcome', 'successful', 'gross', v_gross,
                              'feeRate', v_rate, 'fee', v_fee, 'net', v_net);
  else
    -- ── Goal missed: ended + full refunds for every counted pledge ────────
    update campaigns set status = 'ended' where id = p_campaign_id;

    with created as (
      insert into refunds (pledge_id, amount, status, expected_at)
      select p.id, p.amount, 'initiated', current_date + 5
      from pledges p
      where p.campaign_id = p_campaign_id
        and p.status in ('authorized', 'captured')
        and not exists (select 1 from refunds r where r.pledge_id = p.id)
      returning pledge_id
    )
    select count(*) into v_refunds from created;

    insert into notifications (user_id, type, title, message, project_id)
    select p.backer_id, 'campaign_status',
           'Campaign did not reach its goal',
           '"' || v_campaign.name || '" ended below its funding goal. Your pledge is being refunded in full.',
           p_campaign_id
    from pledges p
    where p.campaign_id = p_campaign_id
      and p.status in ('authorized', 'captured');

    perform _log_admin_action(
      'settle_campaign', 'campaigns', p_campaign_id,
      jsonb_build_object('outcome', 'ended', 'gross', v_gross,
                         'refunds_created', v_refunds)
    );

    return jsonb_build_object('outcome', 'ended', 'gross', v_gross,
                              'refundsCreated', v_refunds);
  end if;
end $$;
revoke execute on function admin_settle_campaign(uuid) from public, anon;
grant execute on function admin_settle_campaign(uuid) to authenticated;

-- ── 2. Payout pipeline (forward-only, one step per call) ──────────────────────
create or replace function admin_advance_payout(p_payout_id uuid)
returns payouts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row payouts;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;

  select * into v_row from payouts where id = p_payout_id;
  if not found then
    raise exception 'payout not found';
  end if;

  if v_row.status = 'processing' then
    update payouts set status = 'sent', sent_at = now()
    where id = p_payout_id returning * into v_row;
  elsif v_row.status = 'sent' then
    update payouts set status = 'received', received_at = now()
    where id = p_payout_id returning * into v_row;
  else
    raise exception 'payout cannot advance from status %', v_row.status;
  end if;

  perform _log_admin_action(
    'advance_payout', 'payouts', p_payout_id,
    jsonb_build_object('to', v_row.status)
  );
  return v_row;
end $$;
revoke execute on function admin_advance_payout(uuid) from public, anon;
grant execute on function admin_advance_payout(uuid) to authenticated;

-- ── 3. Refunds ────────────────────────────────────────────────────────────────
-- Single-pledge dispute path (outside settlement). Settlement fan-out refunds
-- come from admin_settle_campaign above.
create or replace function admin_initiate_refund(p_pledge_id uuid, p_reason text)
returns refunds
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pledge pledges;
  v_row    refunds;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;
  if p_reason is null or btrim(p_reason) = '' then
    raise exception 'a reason is required';
  end if;

  select * into v_pledge from pledges where id = p_pledge_id;
  if not found then
    raise exception 'pledge not found';
  end if;
  if v_pledge.status not in ('authorized', 'captured') then
    raise exception 'pledge is not refundable (status: %)', v_pledge.status;
  end if;
  perform 1 from refunds where pledge_id = p_pledge_id;
  if found then
    raise exception 'a refund already exists for this pledge';
  end if;

  insert into refunds (pledge_id, amount, status, expected_at)
  values (p_pledge_id, v_pledge.amount, 'initiated', current_date + 5)
  returning * into v_row;

  insert into notifications (user_id, type, title, message, project_id)
  values (
    v_pledge.backer_id, 'campaign_status',
    'Refund initiated',
    'A full refund of your pledge is being processed.',
    v_pledge.campaign_id
  );

  perform _log_admin_action(
    'initiate_refund', 'refunds', v_row.id,
    jsonb_build_object('pledge_id', p_pledge_id, 'amount', v_pledge.amount,
                       'reason', btrim(p_reason))
  );
  return v_row;
end $$;
revoke execute on function admin_initiate_refund(uuid, text) from public, anon;
grant execute on function admin_initiate_refund(uuid, text) to authenticated;

-- Completing a refund flips the pledge to 'refunded' (drops out of
-- campaign_stats) and, for a still-active campaign (dispute path), releases
-- the claimed reward-tier slot.
create or replace function admin_complete_refund(p_refund_id uuid)
returns refunds
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row      refunds;
  v_pledge   pledges;
  v_campaign campaigns;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;

  select * into v_row from refunds where id = p_refund_id;
  if not found then
    raise exception 'refund not found';
  end if;
  if v_row.status <> 'initiated' then
    raise exception 'refund is not pending (status: %)', v_row.status;
  end if;

  update refunds set status = 'completed', completed_at = now()
  where id = p_refund_id returning * into v_row;

  select * into v_pledge from pledges where id = v_row.pledge_id;
  update pledges set status = 'refunded' where id = v_row.pledge_id;

  -- Dispute-path slot release: only while the campaign is still live.
  if v_pledge.reward_tier_id is not null then
    select * into v_campaign from campaigns where id = v_pledge.campaign_id;
    if v_campaign.status = 'active' then
      update reward_tiers
         set slots_taken = greatest(slots_taken - 1, 0)
       where id = v_pledge.reward_tier_id;
    end if;
  end if;

  perform _log_admin_action(
    'complete_refund', 'refunds', p_refund_id,
    jsonb_build_object('pledge_id', v_row.pledge_id, 'amount', v_row.amount)
  );
  return v_row;
end $$;
revoke execute on function admin_complete_refund(uuid) from public, anon;
grant execute on function admin_complete_refund(uuid) to authenticated;

-- ── 4. Reward fulfillment oversight ───────────────────────────────────────────
-- No founder-facing fulfillment path exists yet — this is the ops correction
-- tool (pledges have no admin UPDATE policy; the RPC is the sanctioned write).
create or replace function admin_set_pledge_fulfillment(
  p_pledge_id uuid,
  p_status    reward_fulfillment
)
returns pledges
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row  pledges;
  v_from reward_fulfillment;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;

  select reward_fulfillment_status into v_from from pledges where id = p_pledge_id;
  if not found then
    raise exception 'pledge not found';
  end if;

  update pledges set reward_fulfillment_status = p_status
  where id = p_pledge_id returning * into v_row;

  perform _log_admin_action(
    'set_pledge_fulfillment', 'pledges', p_pledge_id,
    jsonb_build_object('from', v_from, 'to', p_status)
  );
  return v_row;
end $$;
revoke execute on function admin_set_pledge_fulfillment(uuid, reward_fulfillment) from public, anon;
grant execute on function admin_set_pledge_fulfillment(uuid, reward_fulfillment) to authenticated;
