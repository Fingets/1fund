-- Manual refunds are bank operations. These RPCs only create work records.
-- Keep existing all-or-nothing eligibility; do not promise an automatic
-- transfer or invent a five-day bank completion date. Payment gates stay off.

create or replace function public.admin_settle_campaign(p_campaign_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_campaign public.campaigns;
  v_gross    numeric;
  v_rate     numeric;
  v_fee      numeric;
  v_net      numeric;
  v_refunds  integer := 0;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;

  select * into v_campaign from public.campaigns where id = p_campaign_id for update;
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
  from public.pledges
  where campaign_id = p_campaign_id and status in ('authorized', 'captured');

  if v_gross >= v_campaign.funding_goal then
    -- ── Goal met: successful + payout ─────────────────────────────────────
    select coalesce((value)::text::numeric, 0.07) into v_rate
    from public.platform_settings where key = 'platform_fee_rate';
    v_rate := coalesce(v_rate, 0.07);
    v_fee  := round(v_gross * v_rate, 2);
    v_net  := v_gross - v_fee;

    update public.campaigns set status = 'successful' where id = p_campaign_id;

    -- Success ⇒ public.pledges are captured at settlement (campaign_stats counts
    -- authorized + captured, so displayed totals don't move).
    update public.pledges set status = 'captured'
    where campaign_id = p_campaign_id and status = 'authorized';

    insert into public.payouts (
      campaign_id, creator_id, gross_amount,
      platform_fee_rate, platform_fee_amount, net_amount,
      status, settled_at
    )
    values (
      p_campaign_id, v_campaign.owner_id, v_gross,
      v_rate, v_fee, v_net,
      'processing', now()
    );

    insert into public.notifications (user_id, type, title, message, project_id)
    values (
      v_campaign.owner_id, 'campaign_status',
      'Campaign successful',
      'Congratulations — "' || v_campaign.name || '" reached its goal! Your payout is being processed.',
      p_campaign_id
    );

    perform public._log_admin_action(
      'settle_campaign', 'campaigns', p_campaign_id,
      jsonb_build_object('outcome', 'successful', 'gross', v_gross,
                         'fee_rate', v_rate, 'fee', v_fee, 'net', v_net)
    );

    return jsonb_build_object('outcome', 'successful', 'gross', v_gross,
                              'feeRate', v_rate, 'fee', v_fee, 'net', v_net);
  else
    -- ── Goal missed: ended + full refunds for every counted pledge ────────
    update public.campaigns set status = 'ended' where id = p_campaign_id;

    with created as (
      insert into public.refunds (pledge_id, amount, status, expected_at)
      select p.id, p.amount, 'initiated', null
      from public.pledges p
      where p.campaign_id = p_campaign_id
        and p.status in ('authorized', 'captured')
        and not exists (select 1 from public.refunds r where r.pledge_id = p.id)
      returning pledge_id
    )
    select count(*) into v_refunds from created;

    insert into public.notifications (user_id, type, title, message, project_id)
    select p.backer_id, 'campaign_status',
           'Campaign did not reach its goal',
           '"' || v_campaign.name || '" ended below its funding goal. A full refund request has been recorded. The 1Fund team will arrange it manually with the bank. Discuss it in the project Telegram group or contact support.',
           p_campaign_id
    from public.pledges p
    where p.campaign_id = p_campaign_id
      and p.status in ('authorized', 'captured');

    perform public._log_admin_action(
      'settle_campaign', 'campaigns', p_campaign_id,
      jsonb_build_object('outcome', 'ended', 'gross', v_gross,
                         'refunds_created', v_refunds)
    );

    return jsonb_build_object('outcome', 'ended', 'gross', v_gross,
                              'refundsCreated', v_refunds);
  end if;
end $$;
revoke execute on function public.admin_settle_campaign(uuid) from public, anon;
grant execute on function public.admin_settle_campaign(uuid) to authenticated;

create or replace function public.admin_initiate_refund(p_pledge_id uuid, p_reason text)
returns public.refunds
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pledge public.pledges;
  v_row    public.refunds;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if p_reason is null or btrim(p_reason) = '' then
    raise exception 'a reason is required';
  end if;

  select * into v_pledge from public.pledges where id = p_pledge_id for update;
  if not found then
    raise exception 'pledge not found';
  end if;
  if v_pledge.status not in ('authorized', 'captured') then
    raise exception 'pledge is not refundable (status: %)', v_pledge.status;
  end if;
  perform 1 from public.refunds where pledge_id = p_pledge_id;
  if found then
    raise exception 'a refund already exists for this pledge';
  end if;

  insert into public.refunds (pledge_id, amount, status, expected_at)
  values (p_pledge_id, v_pledge.amount, 'initiated', null)
  returning * into v_row;

  insert into public.notifications (user_id, type, title, message, project_id)
  values (
    v_pledge.backer_id, 'campaign_status',
    'Manual refund requested',
    'A full refund request has been recorded. The 1Fund team will arrange it manually with the bank. Discuss it in the project Telegram group or contact support.',
    v_pledge.campaign_id
  );

  perform public._log_admin_action(
    'initiate_refund', 'refunds', v_row.id,
    jsonb_build_object('pledge_id', p_pledge_id, 'amount', v_pledge.amount,
                       'reason', btrim(p_reason))
  );
  return v_row;
end $$;
revoke execute on function public.admin_initiate_refund(uuid, text) from public, anon;
grant execute on function public.admin_initiate_refund(uuid, text) to authenticated;

