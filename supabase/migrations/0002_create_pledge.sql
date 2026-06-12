-- ════════════════════════════════════════════════════════════════════════════
-- E2.4 — pledge write
--
-- A backer cannot UPDATE reward_tiers under RLS (tiers_write is owner-only), yet
-- claiming a reward slot must increment reward_tiers.slots_taken atomically with
-- inserting the pledge — and the reward_tiers_not_oversold CHECK must hold under
-- concurrency. So the whole operation runs in one SECURITY DEFINER function.
--
-- The pledge UI is amount-only (no tier picker), so we auto-match the highest
-- reward tier the amount covers that still has a free slot — the same rule the
-- confirmation receipt uses (findMatchedTier). The guarded UPDATE is the race
-- guard: if the chosen tier fills between the SELECT and the UPDATE, it claims
-- nothing and the pledge falls back to no tier rather than overselling.
-- ════════════════════════════════════════════════════════════════════════════

create or replace function create_pledge(p_campaign_id uuid, p_amount numeric)
returns table (txn_ref text, pledge_id uuid, reward_tier_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_backer   uuid := auth.uid();
  v_tier_id  uuid;
  v_txn      text;
  v_pledge   uuid;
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

  -- Highest-value tier the amount covers that still has a free slot.
  select id into v_tier_id
  from reward_tiers
  where campaign_id = p_campaign_id
    and amount_uzs <= p_amount
    and (quantity_limit is null or slots_taken < quantity_limit)
  order by amount_uzs desc
  limit 1;

  -- Claim the slot. The WHERE guard keeps us from overselling if another
  -- pledge took the last slot first; if so, drop the tier for this pledge.
  if v_tier_id is not null then
    update reward_tiers
       set slots_taken = slots_taken + 1
     where id = v_tier_id
       and (quantity_limit is null or slots_taken < quantity_limit);
    if not found then
      v_tier_id := null;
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

grant execute on function create_pledge(uuid, numeric) to authenticated;
