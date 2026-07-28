-- 0022: Hardening follow-ups to 0021 (from adversarial review).
--
-- 1. kyc_documents_owner_insert let a user self-insert a row with
--    status='verified' and a forged reviewed_by (profiles is world-readable,
--    so admin uuids are guessable) — pin the review columns to their pristine
--    state on insert. Review stamps only ever come from admin_review_kyc,
--    which is SECURITY DEFINER and bypasses RLS.
-- 2. Reservations are free (no payment friction), so a loop could inflate
--    campaign_interest_stats.reserved_interest_amount arbitrarily. Now: one
--    ACTIVE reservation per (campaign, supporter) — create_reservation
--    refreshes the existing active reservation in place (amount/tier/note,
--    keeping its reservation_ref) instead of stacking rows — plus a note
--    length cap and an intended_amount sanity cap.
--
-- (kyc-documents storage stays deliberately immutable to owners — no update/
--  delete policies: KYC evidence is append-only; a wrong upload is superseded
--  by uploading a new file under a fresh unique path.)

-- ── 1. Pin review columns on client insert ───────────────────────────────────
drop policy kyc_documents_owner_insert on kyc_documents;
create policy kyc_documents_owner_insert on kyc_documents
  for insert to authenticated with check (
    auth.uid() = profile_id
    and storage_bucket = 'kyc-documents'
    and split_part(storage_path, '/', 1) = auth.uid()::text
    and status = 'pending'
    and reviewed_at is null
    and reviewed_by is null
    and (select is_active_user())
  );

-- ── 2. Reservation anti-inflation ────────────────────────────────────────────
alter table campaign_reservations
  add constraint campaign_reservations_note_len
    check (note is null or char_length(note) <= 500);

create unique index campaign_reservations_one_active
  on campaign_reservations (campaign_id, supporter_id)
  where status = 'active';

create or replace function create_reservation(
  p_campaign_id uuid,
  p_intended_amount numeric,
  p_reward_tier_id uuid default null,
  p_note text default null
)
returns table (reservation_ref text, reservation_id uuid, reward_tier_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_supporter uuid := auth.uid();
  v_tier_amount numeric;
  v_ref text;
  v_id uuid;
begin
  if v_supporter is null then
    raise exception 'not authenticated';
  end if;
  if not exists (select 1 from profiles where id = v_supporter and status = 'active') then
    raise exception 'account is suspended';
  end if;
  if p_intended_amount is null or p_intended_amount <= 0 then
    raise exception 'invalid reservation amount';
  end if;
  -- Sanity cap: reservations carry no payment friction, so an absurd amount
  -- is either a typo or an attempt to inflate the public interest stats.
  if p_intended_amount > 10000000000 then
    raise exception 'reservation amount is too large';
  end if;

  perform 1 from campaigns where id = p_campaign_id and status = 'active';
  if not found then
    raise exception 'campaign is not open for reservations';
  end if;

  perform 1 from campaigns where id = p_campaign_id and owner_id = v_supporter;
  if found then
    raise exception 'owners cannot reserve interest in their own campaign';
  end if;

  if p_reward_tier_id is not null then
    select amount_uzs into v_tier_amount
    from reward_tiers
    where id = p_reward_tier_id and campaign_id = p_campaign_id;
    if not found then
      raise exception 'reward tier not found for this campaign';
    end if;
    if p_intended_amount < v_tier_amount then
      raise exception 'reservation amount is below the selected reward tier';
    end if;
  end if;

  v_ref := 'RSV-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 10));

  -- One active reservation per (campaign, supporter): the partial unique
  -- index arbitrates, and a re-reserve refreshes the existing row in place
  -- (keeping its original reservation_ref). Qualified RETURNING avoids the
  -- plpgsql OUT-column substitution trap (see 0021).
  insert into campaign_reservations (
    reservation_ref, campaign_id, supporter_id, reward_tier_id,
    intended_amount, note
  )
  values (
    v_ref, p_campaign_id, v_supporter, p_reward_tier_id,
    p_intended_amount, nullif(btrim(p_note), '')
  )
  on conflict (campaign_id, supporter_id) where status = 'active'
  do update set
    intended_amount = excluded.intended_amount,
    reward_tier_id  = excluded.reward_tier_id,
    note            = coalesce(excluded.note, campaign_reservations.note),
    updated_at      = now()
  returning campaign_reservations.id, campaign_reservations.reservation_ref
    into v_id, v_ref;

  return query select v_ref, v_id, p_reward_tier_id;
end;
$$;

revoke execute on function create_reservation(uuid, numeric, uuid, text) from public, anon;
grant execute on function create_reservation(uuid, numeric, uuid, text) to authenticated;
