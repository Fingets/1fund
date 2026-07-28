-- 0021: Production no-payment launch foundation.
--
-- Payments and live MyID calls are intentionally out of scope for this launch.
-- Supporters reserve interest without creating paid pledges/transactions, and
-- founders use manual KYC document review until MyID commercial/test access is
-- available.

-- ── Reservations: no money collected, no reward slots claimed ───────────────
create type reservation_status as enum ('active', 'cancelled');

create table campaign_reservations (
  id             uuid primary key default gen_random_uuid(),
  reservation_ref text not null unique,
  campaign_id    uuid not null references campaigns(id) on delete cascade,
  supporter_id   uuid not null references profiles(id) on delete cascade,
  reward_tier_id uuid references reward_tiers(id) on delete set null,
  intended_amount numeric(14,2) not null check (intended_amount > 0),
  status         reservation_status not null default 'active',
  note           text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  cancelled_at   timestamptz
);

create index on campaign_reservations (supporter_id, created_at desc);
create index on campaign_reservations (campaign_id, status);
create trigger trg_campaign_reservations_updated before update on campaign_reservations
  for each row execute function set_updated_at();

alter table campaign_reservations enable row level security;
create policy reservations_supporter_read on campaign_reservations
  for select to authenticated using (auth.uid() = supporter_id);
create policy reservations_owner_read on campaign_reservations
  for select to authenticated using (
    exists (
      select 1 from campaigns c
      where c.id = campaign_id and c.owner_id = auth.uid()
    )
  );
create policy reservations_admin_read on campaign_reservations
  for select to authenticated using ((select is_admin()));

create view campaign_interest_stats as
select
  c.id as campaign_id,
  coalesce(sum(r.intended_amount) filter (where r.status = 'active'), 0) as reserved_interest_amount,
  count(distinct r.supporter_id) filter (where r.status = 'active') as reservers_count
from campaigns c
left join campaign_reservations r on r.campaign_id = c.id
group by c.id;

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

  insert into campaign_reservations (
    reservation_ref, campaign_id, supporter_id, reward_tier_id,
    intended_amount, note
  )
  values (
    v_ref, p_campaign_id, v_supporter, p_reward_tier_id,
    p_intended_amount, nullif(btrim(p_note), '')
  )
  -- NOTE: only `id` here — RETURNING is subject to plpgsql variable
  -- substitution, and `reservation_ref` collides with the OUT column.
  returning id into v_id;

  return query select v_ref, v_id, p_reward_tier_id;
end;
$$;

revoke execute on function create_reservation(uuid, numeric, uuid, text) from public, anon;
grant execute on function create_reservation(uuid, numeric, uuid, text) to authenticated;

create or replace function cancel_reservation(p_reservation_id uuid)
returns campaign_reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row campaign_reservations;
begin
  update campaign_reservations
     set status = 'cancelled', cancelled_at = now(), updated_at = now()
   where id = p_reservation_id
     and supporter_id = auth.uid()
     and status = 'active'
   returning * into v_row;
  if not found then
    raise exception 'reservation not found';
  end if;
  return v_row;
end;
$$;

revoke execute on function cancel_reservation(uuid) from public, anon;
grant execute on function cancel_reservation(uuid) to authenticated;

-- ── Manual KYC document storage and future MyID event boundary ───────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kyc-documents',
  'kyc-documents',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'application/pdf'];

create table kyc_documents (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid not null references profiles(id) on delete cascade,
  storage_bucket text not null default 'kyc-documents',
  storage_path   text not null unique,
  document_type  text not null check (document_type in ('passport', 'address', 'selfie', 'other')),
  original_name  text,
  mime_type      text not null,
  size_bytes     integer not null check (size_bytes > 0 and size_bytes <= 10485760),
  status         kyc_status not null default 'pending',
  created_at     timestamptz not null default now(),
  reviewed_at    timestamptz,
  reviewed_by    uuid references profiles(id) on delete set null
);

create index on kyc_documents (profile_id, created_at desc);
alter table kyc_documents enable row level security;
create policy kyc_documents_owner_read on kyc_documents
  for select to authenticated using (auth.uid() = profile_id);
-- Insert-only for the owner: the path must live under the uploader's own
-- storage folder (metadata may never point at another user's file), and
-- suspended accounts cannot submit (0015 principle). Rows are immutable to
-- clients — review stamps happen inside admin_review_kyc (SECURITY DEFINER).
create policy kyc_documents_owner_insert on kyc_documents
  for insert to authenticated with check (
    auth.uid() = profile_id
    and storage_bucket = 'kyc-documents'
    and split_part(storage_path, '/', 1) = auth.uid()::text
    and (select is_active_user())
  );
create policy kyc_documents_admin_read on kyc_documents
  for select to authenticated using ((select is_admin()));

create policy "kyc_docs_storage_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (select is_active_user())
  );
create policy "kyc_docs_storage_read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "kyc_docs_storage_admin_read"
  on storage.objects for select to authenticated
  using (bucket_id = 'kyc-documents' and (select is_admin()));

create type verification_provider as enum ('manual', 'myid');
create type verification_provider_status as enum ('disabled', 'started', 'completed', 'failed');

create table verification_provider_events (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid not null references profiles(id) on delete cascade,
  provider       verification_provider not null,
  provider_ref   text,
  status         verification_provider_status not null,
  details        jsonb not null default '{}',
  created_at     timestamptz not null default now()
);

create index on verification_provider_events (profile_id, created_at desc);
alter table verification_provider_events enable row level security;
create policy verification_provider_events_owner_read on verification_provider_events
  for select to authenticated using (auth.uid() = profile_id);
create policy verification_provider_events_admin_read on verification_provider_events
  for select to authenticated using ((select is_admin()));

-- Campaigns cannot be approved for production until the founder has passed
-- manual verification. MyID can later set the same identity_verified flag.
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
  v_owner_verified boolean;
begin
  if not is_admin() then
    raise exception 'forbidden';
  end if;

  select c.status, coalesce(p.identity_verified, false)
    into v_from, v_owner_verified
  from campaigns c
  join profiles p on p.id = c.owner_id
  where c.id = p_campaign_id;
  if not found then
    raise exception 'campaign not found';
  end if;

  if p_new_status = 'active' and not v_owner_verified then
    raise exception 'creator verification is required before approval';
  end if;

  if not (
       (v_from = 'submitted' and p_new_status = 'active')
    or (v_from = 'submitted' and p_new_status = 'draft')
    or (v_from = 'active'    and p_new_status = 'cancelled')
    or (v_from = 'cancelled' and p_new_status = 'active')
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

-- ── Manual review completes the document trail ───────────────────────────────
-- Full 0015 body plus: (a) stamp the profile's pending kyc_documents with the
-- decision (clients can never update those rows — no RLS update policy), and
-- (b) append a 'manual' provider event so the manual/MyID audit trail is one
-- table regardless of provider.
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

  update kyc_documents
     set status      = p_decision::kyc_status,
         reviewed_at = now(),
         reviewed_by = auth.uid()
   where profile_id = p_profile_id
     and status = 'pending';

  insert into verification_provider_events (profile_id, provider, status, details)
  values (
    p_profile_id,
    'manual',
    case p_decision when 'verified' then 'completed' else 'failed' end::verification_provider_status,
    jsonb_build_object('decision', p_decision, 'reason', p_reason)
  );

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

-- ── submit_kyc now requires real uploaded documents ──────────────────────────
-- Full 0015 body plus the honesty gate: a KYC request cannot be submitted
-- until at least one document row exists (the old UI set documents_submitted
-- from a copy-only form with no actual files).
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
  if not exists (select 1 from profiles where id = v_uid and status = 'active') then
    raise exception 'account is suspended';
  end if;
  if not exists (select 1 from kyc_documents where profile_id = v_uid) then
    raise exception 'no documents uploaded';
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
