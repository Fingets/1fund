-- Owner decision, 2026-09-25: pause identity verification until storage and
-- operating policy are approved. No profile flags or historical records change.
-- Re-enabling requires a deliberate migration AND the application feature flag.
create function public.identity_verification_enabled() returns boolean
language sql stable set search_path = '' as $$ select false; $$;
revoke all on function public.identity_verification_enabled() from public;
grant execute on function public.identity_verification_enabled() to anon, authenticated;

-- Restrictive policies compose with the existing owner/role/attestation checks.
create policy kyc_intake_enabled on public.kyc_documents as restrictive
  for insert to authenticated with check (public.identity_verification_enabled());
create policy kyc_intake_enabled on storage.objects as restrictive
  for insert to authenticated with check (bucket_id <> 'kyc-documents' or public.identity_verification_enabled());

create or replace function public.submit_founder_kyc(p_payload jsonb)
returns public.kyc_verifications language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_ids uuid[]; v_id uuid; v_row public.kyc_verifications;
  v_name text := btrim(p_payload->>'legal_name');
  v_company text := nullif(btrim(p_payload->>'company_name'), '');
  v_number text := nullif(btrim(p_payload->>'company_number'), '');
begin
  if not public.identity_verification_enabled() then raise exception 'kyc_paused'; end if;
  perform 1 from public.profiles where id = v_uid for update;
  if not public.is_founder() then raise exception 'kyc_founder_required'; end if;
  if not exists(select 1 from identity.identity_user where id = v_uid and "emailVerified")
    then raise exception 'kyc_email_required'; end if;
  if p_payload->>'consent_version' is distinct from 'manual-kyc-v1'
    or p_payload->'consent' is distinct from 'true'::jsonb then raise exception 'kyc_consent_required'; end if;
  if v_name is null or char_length(v_name) not between 2 and 200
    or ((v_company is null) <> (v_number is null))
    or (v_company is not null and (char_length(v_company) not between 2 and 200
      or char_length(v_number) not between 2 and 80)) then raise exception 'kyc_invalid_details'; end if;
  select * into v_row from public.kyc_verifications where profile_id = v_uid for update;
  if found and (v_row.status = 'verified' or (v_row.status = 'pending' and v_row.documents_submitted))
    then raise exception 'kyc_request_locked'; end if;
  if jsonb_typeof(p_payload->'document_ids') is distinct from 'array' then raise exception 'kyc_documents_required'; end if;
  select array_agg(value::uuid) into v_ids from jsonb_array_elements_text(p_payload->'document_ids');
  if coalesce(cardinality(v_ids),0) not between 1 and 4
    or (select count(distinct x) from unnest(v_ids) x) <> cardinality(v_ids)
    then raise exception 'kyc_documents_required'; end if;
  perform 1 from public.kyc_documents where id = any(v_ids) order by id for update;
  if (select count(*) from public.kyc_documents d join storage.verified_kyc_objects o
    on o.name = d.storage_path and o.owner = d.profile_id
    where d.id = any(v_ids) and d.profile_id = v_uid and d.status = 'pending'
      and d.document_type in ('passport','other') and d.storage_bucket = 'kyc-documents'
      and o.document_type = d.document_type and o.mime_type = d.mime_type and o.size_bytes = d.size_bytes
      and o.original_name is not distinct from d.original_name
      and not exists(select 1 from public.kyc_submissions s where d.id = any(s.document_ids)))
      <> cardinality(v_ids) then raise exception 'kyc_document_missing'; end if;
  if not exists(select 1 from public.kyc_documents where id = any(v_ids) and document_type = 'passport')
    then raise exception 'kyc_identity_required'; end if;
  if v_company is not null and not exists(select 1 from public.kyc_documents where id = any(v_ids) and document_type = 'other')
    then raise exception 'kyc_company_document_required'; end if;
  insert into public.kyc_submissions(profile_id,document_ids,legal_name,company_name,company_number,consent_version)
    values(v_uid,v_ids,v_name,v_company,v_number,'manual-kyc-v1') returning id into v_id;
  insert into public.kyc_verifications(profile_id,status,provider,provider_ref,documents_submitted,submitted_at)
    values(v_uid,'pending','manual',v_id::text,true,now())
    on conflict(profile_id) do update set status='pending',provider='manual',provider_ref=v_id::text,
      documents_submitted=true,submitted_at=now(),identity_verified=false,address_verified=false,
      accredited=false,verified_at=null,rejected_reason=null returning * into v_row;
  insert into public.verification_provider_events(profile_id,provider,provider_ref,status,details)
    values(v_uid,'manual',v_id::text,'started',jsonb_build_object('submission_id',v_id));
  return v_row;
end $$;

create or replace function public.review_founder_kyc(p_submission_id uuid, p_decision text,
  p_checklist jsonb default '{}', p_reason text default null)
returns public.kyc_verifications language plpgsql security definer set search_path = '' as $$
declare
  v_submission public.kyc_submissions; v_row public.kyc_verifications;
  v_profile uuid; v_method text := p_checklist->>'method';
begin
  if not public.identity_verification_enabled() then raise exception 'kyc_paused'; end if;
  if not public.is_admin() then raise exception 'kyc_reviewer_required'; end if;
  if p_decision is null or p_decision not in ('verified','rejected') then raise exception 'kyc_invalid_decision'; end if;
  select profile_id into v_profile from public.kyc_submissions where id=p_submission_id;
  if v_profile is null then raise exception 'kyc_submission_missing'; end if;
  perform 1 from public.profiles where id=v_profile for update;
  if not exists(select 1 from public.profiles where id=v_profile and role='founder' and status='active')
    then raise exception 'kyc_account_inactive'; end if;
  select * into v_row from public.kyc_verifications where profile_id=v_profile for update;
  select * into v_submission from public.kyc_submissions where id=p_submission_id for update;
  if v_row.provider_ref is distinct from p_submission_id::text or v_submission.status<>'pending'
    or v_row.status<>'pending' then raise exception 'kyc_stale_review'; end if;
  if p_decision='rejected' and (p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000)
    then raise exception 'kyc_reason_required'; end if;
  if p_decision='verified' then
    if v_method is null or v_method not in ('video_call','in_person')
      or p_checklist->'document_valid' is distinct from 'true'::jsonb
      or p_checklist->'name_matches' is distinct from 'true'::jsonb
      or p_checklist->'person_matches' is distinct from 'true'::jsonb
      or (v_submission.company_name is not null and p_checklist->'company_authority_verified' is distinct from 'true'::jsonb)
      then raise exception 'kyc_checklist_required'; end if;
    if (select count(*) from public.kyc_documents d join storage.verified_kyc_objects o
      on o.name=d.storage_path and o.owner=d.profile_id where d.id=any(v_submission.document_ids)
        and o.document_type=d.document_type and o.mime_type=d.mime_type and o.size_bytes=d.size_bytes)
        <> cardinality(v_submission.document_ids) then raise exception 'kyc_document_missing'; end if;
  end if;
  update public.kyc_submissions set status=p_decision::public.kyc_status, reviewed_at=now(),reviewed_by=auth.uid(),
    review_method=case when p_decision='verified' then v_method end,
    checklist=case when p_decision='verified' then jsonb_build_object('document_valid',true,'name_matches',true,
      'person_matches',true,'company_authority_verified',v_submission.company_name is not null) else '{}'::jsonb end,
    reason=case when p_decision='rejected' then btrim(p_reason) end where id=p_submission_id;
  update public.kyc_documents set status=p_decision::public.kyc_status,reviewed_at=now(),reviewed_by=auth.uid()
    where id=any(v_submission.document_ids);
  update public.kyc_verifications set status=p_decision::public.kyc_status,identity_verified=p_decision='verified',
    address_verified=false,accredited=false,verified_at=case when p_decision='verified' then now() end,
    rejected_reason=case when p_decision='rejected' then btrim(p_reason) end where profile_id=v_profile returning * into v_row;
  insert into public.verification_provider_events(profile_id,provider,provider_ref,status,details)
    values(v_profile,'manual',p_submission_id::text,
      case when p_decision='verified' then 'completed' else 'failed' end::public.verification_provider_status,
      jsonb_build_object('submission_id',p_submission_id,'decision',p_decision,'reviewer_id',auth.uid()));
  perform public._log_admin_action('review_kyc','kyc_verifications',v_row.id,
    jsonb_build_object('profile_id',v_profile,'submission_id',p_submission_id,'decision',p_decision));
  insert into public.notifications(user_id,type,title,message) values(v_profile,'kyc_update',
    case when p_decision='verified' then 'Identity checked' else 'Verification needs changes' end,
    'Open Settings > Verification to see your review result.');
  return v_row;
end $$;

create or replace function public.revoke_founder_kyc(p_profile_id uuid,p_expected_ref text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
declare v_row public.kyc_verifications;
begin
  if not public.identity_verification_enabled() then raise exception 'kyc_paused'; end if;
  if not public.is_admin() then raise exception 'kyc_reviewer_required'; end if;
  if p_reason is null or char_length(btrim(p_reason)) not between 1 and 1000 then raise exception 'kyc_reason_required'; end if;
  perform 1 from public.profiles where id=p_profile_id for update;
  select * into v_row from public.kyc_verifications where profile_id=p_profile_id for update;
  if not found or v_row.status<>'verified' or v_row.provider_ref is distinct from p_expected_ref
    then raise exception 'kyc_stale_review'; end if;
  update public.kyc_verifications set status='rejected',identity_verified=false,address_verified=false,
    verified_at=null,rejected_reason=btrim(p_reason) where profile_id=p_profile_id;
  perform public._log_admin_action('review_kyc','kyc_verifications',v_row.id,
    jsonb_build_object('profile_id',p_profile_id,'decision','revoked','submission_id',p_expected_ref));
  insert into public.verification_provider_events(profile_id,provider,provider_ref,status,details)
    values(p_profile_id,'manual',p_expected_ref,'failed',
      jsonb_build_object('decision','revoked','reviewer_id',auth.uid(),'reason',btrim(p_reason)));
  insert into public.notifications(user_id,type,title,message)
    values(p_profile_id,'kyc_update','Identity review required','Open Settings > Verification to see the requested corrections.');
end $$;

-- Preserve MFA, active founder, lifecycle, Telegram, row locks and auditing.
create or replace function public.admin_set_campaign_status(
  p_campaign_id   uuid,
  p_new_status    public.campaign_status,
  p_reason        text default null,
  p_telegram_link text default null
)
returns public.campaigns
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.campaigns;
  v_from public.campaign_status;
  v_owner_verified boolean;
  v_owner_is_active_founder boolean;
  v_link text := nullif(btrim(coalesce(p_telegram_link, '')), '');
  v_existing text;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;

  select
    c.status,
    coalesce(p.identity_verified, false),
    p.role = 'founder' and p.status = 'active'
  into v_from, v_owner_verified, v_owner_is_active_founder
  from public.campaigns c
  join public.profiles p on p.id = c.owner_id
  where c.id = p_campaign_id
  for update of c
  for share of p;

  if not found then
    raise exception 'campaign not found';
  end if;
  if p_new_status = 'active' and not v_owner_is_active_founder then
    raise exception 'campaign owner must be an active founder';
  end if;
  if public.identity_verification_enabled() and p_new_status = 'active' and not v_owner_verified then
    raise exception 'creator verification is required before approval';
  end if;

  if not (
       (v_from = 'submitted' and p_new_status = 'active')      -- approve
    or (v_from = 'submitted' and p_new_status = 'draft')       -- send back
    or (v_from = 'active' and p_new_status = 'cancelled')      -- takedown
    or (v_from = 'cancelled' and p_new_status = 'active')      -- reinstate
  ) then
    raise exception 'illegal transition % -> %', v_from, p_new_status;
  end if;
  if p_new_status in ('draft', 'cancelled')
     and (p_reason is null or btrim(p_reason) = '') then
    raise exception 'a reason is required for this transition';
  end if;

  -- ── New in 0037: a live campaign must have a Telegram channel ────────────
  if p_new_status = 'active' then
    select t.invite_link into v_existing
      from public.campaign_telegram_channels t
     where t.campaign_id = p_campaign_id;

    -- Reinstating reuses the stored link unless the admin supplies a new one;
    -- a first approval must supply one.
    if v_link is null then
      v_link := v_existing;
    end if;
    if v_link is null then
      raise exception
        'validation: a Telegram invite link is required to activate a campaign';
    end if;
    if not public.is_valid_telegram_invite(v_link) then
      raise exception 'validation: a valid https://t.me/… invite link is required';
    end if;

    insert into public.campaign_telegram_channels (campaign_id, invite_link, set_by)
    values (p_campaign_id, v_link, (select auth.uid()))
    on conflict (campaign_id) do update
      set invite_link = excluded.invite_link,
          set_by      = excluded.set_by;
  elsif v_link is not null then
    -- Reject rather than silently ignore: a link on a send-back/takedown means
    -- the caller misunderstood the API (SQL-006).
    raise exception
      'validation: a Telegram invite link applies only to activation';
  end if;
  -- ────────────────────────────────────────────────────────────────────────

  update public.campaigns c
  set status = p_new_status
  where c.id = p_campaign_id
  returning c.* into v_row;

  insert into public.notifications (user_id, type, title, message, project_id)
  values (
    v_row.owner_id,
    'campaign_status',
    case p_new_status
      when 'active' then 'Campaign approved'
      when 'draft' then 'Campaign returned for edits'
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

  perform public._log_admin_action(
    'set_campaign_status',
    'campaigns',
    p_campaign_id,
    jsonb_build_object(
      'from', v_from,
      'to', p_new_status,
      'reason', p_reason,
      'telegram_link', v_link
    )
  );

  return v_row;
end;
$$;

-- Only the identity prerequisite changes; all payment safeguards remain.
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
      and role='founder' and status='active'
      and (not public.identity_verification_enabled() or identity_verified)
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
