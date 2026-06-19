-- ════════════════════════════════════════════════════════════════════════════
-- Project-page redesign — exact-tier pledge ("Выбрать")
--
-- 0002's create_pledge is amount-only: it auto-matches the highest tier the amount
-- covers. The redesign adds a per-tier «Выбрать» button, so the supporter picks a
-- SPECIFIC tier. We add an optional p_reward_tier_id: when supplied we claim THAT
-- tier (or fail loudly if it's sold out / underfunded) rather than silently
-- matching a different one; when null we keep the original auto-match behaviour so
-- the existing amount-only flow is unchanged.
--
-- Adding a defaulted 3rd arg would make a 2-arg call ambiguous against the old
-- function, so the old 2-arg signature is dropped first.
-- ════════════════════════════════════════════════════════════════════════════

drop function if exists create_pledge(uuid, numeric);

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
