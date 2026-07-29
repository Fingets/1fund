-- 0026: Xazna e-commerce payment invoices (E3, first real money path).
--
-- Flow (per the bank's "E-commerce Xazna merchant integration" instruction):
--   1. 1fund creates an invoice row and redirects the supporter to
--      https://pay.xazna.uz/billing/universal?merchantId=..&amount=..&invoice=..&returnURL=..
--   2. Xazna calls OUR merchant API `get.info` to render the payment sheet.
--   3. After a successful charge Xazna calls OUR `pay` with the
--      xaznaTransactionId; that call is what makes the payment real here.
--   4. Xazna may call OUR `check` to re-read the transaction status.
--
-- IMPORTANT: the bank documents no merchant -> Xazna status API. Our own
-- xazna_invoices row (written by the authenticated `pay` callback) is the
-- authoritative payment record; the return page reads it server-side and
-- never trusts anything in the redirect URL.
--
-- Money unit: amount_minor is ALWAYS tiyin (1 UZS = 100 tiyin). The bank's
-- instruction states the checkout URL amount is in sums while get.info/pay
-- amounts are in tiyin ("100000, // 1000.00 so'm"); that split is handled in
-- application code behind XAZNA_CHECKOUT_AMOUNT_UNIT / XAZNA_CALLBACK_AMOUNT_UNIT
-- and is still pending written confirmation from the bank.

create type xazna_invoice_status as enum (
  'created',
  'paid',
  'cancelled',
  'expired'
);

create table xazna_invoices (
  id                   uuid primary key default gen_random_uuid(),
  -- Public, unpredictable payment reference sent to Xazna in the URL.
  -- Never a sequential id.
  invoice              text not null unique
                         check (invoice ~ '^[A-Za-z0-9_-]{8,64}$'),
  campaign_id          uuid not null references campaigns(id) on delete restrict,
  supporter_id         uuid not null references profiles(id) on delete restrict,
  reward_tier_id       uuid references reward_tiers(id) on delete set null,
  -- Smallest supported unit (tiyin), integer only — never floating point.
  amount_minor         bigint not null check (amount_minor > 0),
  currency             text not null default 'UZS' check (currency = 'UZS'),
  status               xazna_invoice_status not null default 'created',
  description          text,
  -- Set by the `pay` callback; unique so one bank transaction can never be
  -- applied to two invoices.
  xazna_transaction_id text unique,
  -- The canonical financial record, created only on successful payment.
  pledge_id            uuid unique references pledges(id) on delete set null,
  paid_at              timestamptz,
  expires_at           timestamptz not null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index on xazna_invoices (supporter_id, created_at desc);
create index on xazna_invoices (campaign_id, status);
create index on xazna_invoices (status, expires_at);

create trigger trg_xazna_invoices_updated before update on xazna_invoices
  for each row execute function set_updated_at();

-- ── RLS ─────────────────────────────────────────────────────────────────────
-- Read-only for clients. Every write goes through the SECURITY DEFINER
-- functions below (supporter-initiated) or the service-role callback route
-- (bank-initiated), so there are deliberately no insert/update policies.
alter table xazna_invoices enable row level security;

create policy xazna_invoices_supporter_read on xazna_invoices
  for select to authenticated using (auth.uid() = supporter_id);
create policy xazna_invoices_admin_read on xazna_invoices
  for select to authenticated using ((select is_admin()));

-- ── Supporter-initiated: create a payable invoice ───────────────────────────
-- Mirrors create_reservation's eligibility rules exactly (active account,
-- active campaign, not the owner, reward-tier floor) so the paid path can
-- never be opened where the no-payment path is refused.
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
  -- The checkout URL carries whole sums, so only whole-sum amounts are payable.
  if p_amount_minor % 100 <> 0 then
    raise exception 'amount must be a whole number of sums';
  end if;
  if p_ttl_minutes is null or p_ttl_minutes <= 0 or p_ttl_minutes > 1440 then
    raise exception 'invalid invoice ttl';
  end if;

  select name into v_campaign from campaigns
   where id = p_campaign_id and status = 'active';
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

  -- Only one payable invoice per (supporter, campaign) at a time: supersede
  -- any earlier unpaid one so a supporter cannot accidentally pay twice for
  -- the same intent from two tabs.
  update xazna_invoices
     set status = 'cancelled'
   where supporter_id = v_supporter
     and campaign_id = p_campaign_id
     and status = 'created';

  -- Unpredictable public reference (gen_random_uuid is CSPRNG-backed).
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

revoke execute on function create_xazna_invoice(uuid, bigint, uuid, integer) from public, anon;
grant execute on function create_xazna_invoice(uuid, bigint, uuid, integer) to authenticated;

-- ── Bank-initiated: apply a `pay` callback ──────────────────────────────────
-- Called by the merchant API route with the service-role key. Runs the whole
-- state change under a row lock so duplicate callbacks (which the bank retries
-- on network failure) are deterministic and can never double-charge:
--   'paid'       - first successful application
--   'duplicate'  - same transaction id + amount replayed; returns the SAME
--                  pledge, so the caller can answer success again
--   'conflict'   - already paid by a different transaction id
--   'mismatch'   - amount differs from the invoice
--   'not_found' / 'cancelled' / 'expired'
create or replace function xazna_apply_payment(
  p_invoice              text,
  p_amount_minor         bigint,
  p_xazna_transaction_id text,
  p_paid_at              timestamptz default now()
)
returns table (outcome text, pledge_id uuid, txn_ref text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv     xazna_invoices%rowtype;
  v_tier    uuid;
  v_txn     text;
  v_pledge  uuid;
begin
  if p_invoice is null or p_xazna_transaction_id is null then
    raise exception 'invoice and xaznaTransactionId are required';
  end if;

  select * into v_inv from xazna_invoices
   where invoice = p_invoice
   for update;

  if not found then
    return query select 'not_found'::text, null::uuid, null::text;
    return;
  end if;

  if v_inv.status = 'paid' then
    if v_inv.xazna_transaction_id = p_xazna_transaction_id
       and v_inv.amount_minor = p_amount_minor then
      select p.txn_ref into v_txn from pledges p where p.id = v_inv.pledge_id;
      return query select 'duplicate'::text, v_inv.pledge_id, v_txn;
    else
      return query select 'conflict'::text, v_inv.pledge_id, null::text;
    end if;
    return;
  end if;

  if v_inv.status = 'cancelled' then
    return query select 'cancelled'::text, null::uuid, null::text;
    return;
  end if;

  if v_inv.status = 'expired' or v_inv.expires_at < now() then
    update xazna_invoices set status = 'expired' where id = v_inv.id;
    return query select 'expired'::text, null::uuid, null::text;
    return;
  end if;

  if v_inv.amount_minor <> p_amount_minor then
    return query select 'mismatch'::text, null::uuid, null::text;
    return;
  end if;

  -- One bank transaction may only ever settle one invoice.
  if exists (
    select 1 from xazna_invoices
     where xazna_transaction_id = p_xazna_transaction_id and id <> v_inv.id
  ) then
    return query select 'conflict'::text, null::uuid, null::text;
    return;
  end if;

  -- Claim the reward slot with the same not-oversold guard as create_pledge:
  -- if it filled in the meantime the payment still succeeds, without a tier.
  v_tier := v_inv.reward_tier_id;
  if v_tier is not null then
    update reward_tiers
       set slots_taken = slots_taken + 1
     where id = v_tier
       and (quantity_limit is null or slots_taken < quantity_limit);
    if not found then
      v_tier := null;
    end if;
  end if;

  v_txn := 'TXN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));

  insert into pledges (
    backer_id, campaign_id, reward_tier_id, amount,
    status, reward_fulfillment_status, txn_ref, pledged_at
  )
  values (
    v_inv.supporter_id, v_inv.campaign_id, v_tier,
    (v_inv.amount_minor / 100.0)::numeric(14,2),
    'captured', 'pending', v_txn, p_paid_at
  )
  returning id into v_pledge;

  insert into transactions (
    pledge_id, gateway, gateway_ref, amount, status, paid_at
  )
  values (
    v_pledge, 'xazna', p_xazna_transaction_id,
    (v_inv.amount_minor / 100.0)::numeric(14,2), 'confirmed', p_paid_at
  );

  update xazna_invoices
     set status = 'paid',
         xazna_transaction_id = p_xazna_transaction_id,
         pledge_id = v_pledge,
         paid_at = p_paid_at
   where id = v_inv.id;

  return query select 'paid'::text, v_pledge, v_txn;
end;
$$;

-- Service-role only: the merchant callback route is the sole caller.
revoke execute on function xazna_apply_payment(text, bigint, text, timestamptz)
  from public, anon, authenticated;

-- ── Housekeeping: lazily expire stale invoices ──────────────────────────────
create or replace function xazna_expire_stale_invoices()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update xazna_invoices
     set status = 'expired'
   where status = 'created'
     and expires_at < now();
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function xazna_expire_stale_invoices() from public, anon, authenticated;
