-- Immutable evidence sets for manual founder review. Document bytes stay in UZ.
create table public.kyc_submissions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  document_ids uuid[] not null check (cardinality(document_ids) between 1 and 4),
  legal_name text not null check (char_length(btrim(legal_name)) between 2 and 200),
  company_name text check (char_length(company_name) between 2 and 200),
  company_number text check (char_length(company_number) between 2 and 80),
  consent_version text not null check (consent_version = 'manual-kyc-v1'),
  submitted_at timestamptz not null default now(),
  status public.kyc_status not null default 'pending',
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_method text check (review_method in ('video_call', 'in_person')),
  checklist jsonb not null default '{}',
  reason text check (char_length(reason) between 1 and 1000),
  check ((company_name is null) = (company_number is null))
);
create index on public.kyc_submissions(profile_id, submitted_at desc);
create unique index kyc_one_pending_submission on public.kyc_submissions(profile_id) where status = 'pending';
alter table public.kyc_submissions enable row level security;
create policy kyc_submission_read on public.kyc_submissions for select to authenticated
  using ((profile_id = (select auth.uid()) and (select public.is_active_user())) or (select public.is_admin()));
revoke all on public.kyc_submissions from public, anon, authenticated;
grant select on public.kyc_submissions to authenticated;
grant all on public.kyc_submissions to service_role;

-- Supporters confirm email; do not collect their identity documents in this MVP.
drop policy kyc_documents_owner_insert on public.kyc_documents;
create policy kyc_documents_owner_insert on public.kyc_documents for insert to authenticated
  with check (profile_id = (select auth.uid()) and storage_bucket = 'kyc-documents'
    and split_part(storage_path, '/', 1) = (select auth.uid())::text
    and status = 'pending' and reviewed_at is null and reviewed_by is null
    and document_type in ('passport', 'other') and (select public.is_founder()));
drop policy kyc_docs_storage_insert on storage.objects;
create policy kyc_docs_storage_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'kyc-documents' and split_part(name, '/', 1) = (select auth.uid())::text
    and (select public.is_founder()));

-- A profile lock also serializes upload intent/completion with submission.
create function public.guard_kyc_upload() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_profile uuid;
begin
  if tg_table_schema = 'storage' then
    if new.bucket_id <> 'kyc-documents' then return new; end if;
    v_profile := new.owner;
  else v_profile := new.profile_id; end if;
  perform 1 from public.profiles where id = v_profile for update;
  if exists(select 1 from public.kyc_verifications where profile_id = v_profile
    and (status = 'verified' or (status = 'pending' and documents_submitted))) then
    raise exception 'kyc_request_locked';
  end if;
  return new;
end $$;
revoke all on function public.guard_kyc_upload() from public, anon, authenticated;
create trigger guard_kyc_upload before insert on storage.objects
  for each row execute function public.guard_kyc_upload();
create trigger guard_kyc_metadata before insert on public.kyc_documents
  for each row execute function public.guard_kyc_upload();

create function public.submit_founder_kyc(p_payload jsonb)
returns public.kyc_verifications language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_ids uuid[]; v_id uuid; v_row public.kyc_verifications;
  v_name text := btrim(p_payload->>'legal_name');
  v_company text := nullif(btrim(p_payload->>'company_name'), '');
  v_number text := nullif(btrim(p_payload->>'company_number'), '');
begin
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
revoke all on function public.submit_founder_kyc(jsonb) from public, anon;
grant execute on function public.submit_founder_kyc(jsonb) to authenticated;

create function public.review_founder_kyc(p_submission_id uuid, p_decision text,
  p_checklist jsonb default '{}', p_reason text default null)
returns public.kyc_verifications language plpgsql security definer set search_path = '' as $$
declare
  v_submission public.kyc_submissions; v_row public.kyc_verifications;
  v_profile uuid; v_method text := p_checklist->>'method';
begin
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
revoke all on function public.review_founder_kyc(uuid,text,jsonb,text) from public,anon;
grant execute on function public.review_founder_kyc(uuid,text,jsonb,text) to authenticated;

-- Explicit revocation preserves the original submission and reviewer checklist.
create function public.revoke_founder_kyc(p_profile_id uuid,p_expected_ref text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
declare v_row public.kyc_verifications;
begin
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
revoke all on function public.revoke_founder_kyc(uuid,text,text) from public,anon;
grant execute on function public.revoke_founder_kyc(uuid,text,text) to authenticated;

create or replace function public.submit_kyc() returns public.kyc_verifications
language plpgsql security definer set search_path='' as $$
begin raise exception 'kyc_use_founder_form'; end $$;
create or replace function public.admin_review_kyc(p_profile_id uuid,p_decision text,p_reason text default null)
returns public.kyc_verifications language plpgsql security definer set search_path='' as $$
begin raise exception 'kyc_use_submission_review'; end $$;

-- No consent or document snapshot exists for legacy pending requests. Return
-- them for resubmission; preserve previously verified records and their audit.
update public.kyc_verifications set status='rejected',identity_verified=false,address_verified=false,
  rejected_reason='Please use the updated verification form to submit your documents.'
  where status='pending' and documents_submitted;
