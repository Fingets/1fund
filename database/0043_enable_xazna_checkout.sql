-- Enable only invoice creation, never caller-controlled financial settlement.
create or replace function public.create_xazna_invoice(
  p_campaign_id uuid, p_amount_minor bigint,
  p_reward_tier_id uuid default null, p_ttl_minutes integer default 60
) returns table(invoice text, invoice_id uuid, amount_minor bigint, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_campaign public.campaigns%rowtype;
  v_tier public.reward_tiers%rowtype;
  v_existing public.xazna_invoices%rowtype;
  v_ref text; v_id uuid; v_expires timestamptz; v_holds bigint;
begin
  if v_uid is null or not public.is_supporter() then
    raise exception 'forbidden: active supporter required';
  end if;
  if p_amount_minor is null or p_amount_minor <= 0 or p_amount_minor > 100000000000
     or p_amount_minor % 100 <> 0 then
    raise exception 'invalid payment amount';
  end if;
  if p_ttl_minutes is null or p_ttl_minutes < 1 or p_ttl_minutes > 1440 then
    raise exception 'invalid invoice ttl';
  end if;
  -- Serialize invoice creation for this campaign, including inventory checks.
  select * into v_campaign from public.campaigns where id=p_campaign_id for update;
  if not found or v_campaign.status <> 'active' or v_campaign.deadline <= now() then
    raise exception 'campaign is not open for payments';
  end if;
  if v_campaign.owner_id=v_uid or not exists (
    select 1 from public.profiles where id=v_campaign.owner_id
      and role='founder' and status='active' and identity_verified
  ) then raise exception 'campaign founder is not eligible'; end if;
  if not exists (select 1 from public.campaign_telegram_channels where campaign_id=p_campaign_id) then
    raise exception 'campaign Telegram group is not configured';
  end if;
  -- Retrying the same checkout reuses the payable invoice. Never cancel a
  -- different invoice that the bank may already be processing.
  select * into v_existing from public.xazna_invoices i
    where i.campaign_id=p_campaign_id and i.supporter_id=v_uid and i.status='created'
      and i.expires_at > now() and i.amount_minor=p_amount_minor
      and i.reward_tier_id is not distinct from p_reward_tier_id
    order by i.created_at desc limit 1;
  if found then
    return query select v_existing.invoice,v_existing.id,v_existing.amount_minor,v_existing.expires_at;
    return;
  end if;
  if p_reward_tier_id is not null then
    select * into v_tier from public.reward_tiers
      where id=p_reward_tier_id and campaign_id=p_campaign_id for update;
    if not found then raise exception 'reward tier not found'; end if;
    if p_amount_minor < v_tier.amount_uzs*100 then raise exception 'payment below selected reward'; end if;
    select count(*) into v_holds from public.xazna_invoices i
      where i.reward_tier_id=p_reward_tier_id and i.status='created' and i.expires_at>now();
    if v_tier.quantity_limit is not null and v_tier.slots_taken+v_holds >= v_tier.quantity_limit then
      raise exception 'reward is sold out or awaiting another payment';
    end if;
  end if;
  v_ref := 'INV' || replace(gen_random_uuid()::text,'-','');
  v_expires := least(now()+make_interval(mins=>p_ttl_minutes),v_campaign.deadline);
  insert into public.xazna_invoices(invoice,campaign_id,supporter_id,reward_tier_id,amount_minor,description,expires_at)
    values(v_ref,p_campaign_id,v_uid,p_reward_tier_id,p_amount_minor,v_campaign.name,v_expires)
    returning id into v_id;
  return query select v_ref,v_id,p_amount_minor,v_expires;
end;
$$;
revoke execute on function public.create_xazna_invoice(uuid,bigint,uuid,integer) from public,anon;
grant execute on function public.create_xazna_invoice(uuid,bigint,uuid,integer) to authenticated;

-- Invoices remain read-only and private, including after account suspension.
drop policy xazna_invoices_supporter_read on public.xazna_invoices;
create policy xazna_invoices_supporter_read on public.xazna_invoices for select to authenticated
  using (supporter_id=auth.uid() and public.is_supporter());
grant select on public.xazna_invoices to authenticated;
revoke insert,update,delete on public.xazna_invoices from anon,authenticated;

-- Aggregate only confirmed Xazna money, never reservation intent. Deliberately
-- owner-executed with a caller-aware lifecycle predicate: invoker execution
-- would undercount by applying the caller's private pledge row policies.
create or replace view public.campaign_stats with (security_invoker=false,security_barrier=true) as
select c.id as campaign_id,
  coalesce(sum(p.amount),0) as funds_raised,
  count(distinct p.backer_id) as backers_count,
  case when c.funding_goal>0 then round(coalesce(sum(p.amount),0)/c.funding_goal*100) else 0 end as progress
from public.campaigns c
left join public.pledges p on p.campaign_id=c.id and p.status='captured'
  and exists (select 1 from public.xazna_invoices i where i.pledge_id=p.id
    and i.status='paid' and i.paid_at is not null and i.xazna_transaction_id is not null)
where public.can_read_campaign(c.id)
group by c.id,c.funding_goal;
grant select on public.campaign_stats to anon,authenticated;

-- Keep economic reward terms stable while a bank can still pay the invoice or
-- a confirmed supporter owns the reward. Administrative fulfillment changes
-- can still update slots_taken; expired unused invoices do not freeze a tier.
create or replace function public.guard_invoiced_reward_terms() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if exists(select 1 from public.xazna_invoices i where i.reward_tier_id=old.id
    and (i.status='paid' or (i.status='created' and i.expires_at>now()))) then
    if TG_OP='DELETE' then raise exception 'reward has payment history'; end if;
    if (to_jsonb(new)-'slots_taken'-'updated_at') is distinct from (to_jsonb(old)-'slots_taken'-'updated_at') then
      raise exception 'reward terms are locked by payment history';
    end if;
  end if;
  if TG_OP='DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.guard_invoiced_reward_terms() from public,anon,authenticated;
create trigger trg_invoiced_reward_terms before update or delete on public.reward_tiers
for each row execute function public.guard_invoiced_reward_terms();
