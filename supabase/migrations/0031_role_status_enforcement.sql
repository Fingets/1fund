-- 0031: Database-enforced role, account-status, and ownership boundaries.
--
-- Client shells route founders, supporters, and administrators to different
-- experiences, but browser routing is not authorization. Keep every active
-- write contract intact while making PostgreSQL the final role boundary.

-- ── Trusted authorization helpers ──────────────────────────────────────────

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'active'
  );
$$;

create or replace function public.is_founder()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'founder'
      and p.status = 'active'
  );
$$;

create or replace function public.is_supporter()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'supporter'
      and p.status = 'active'
  );
$$;

-- Preserve 0023 exactly: a verified MFA factor makes AAL2 mandatory, while an
-- active development admin with no verified factor may continue at AAL1.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.status = 'active'
  )
  and (
    coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2'
    or not exists (
      select 1
      from auth.mfa_factors f
      where f.user_id = auth.uid()
        and f.status = 'verified'
    )
  );
$$;

-- Ownership is deliberately separate from role/status. Callers combine it
-- with is_founder(), which keeps the helper useful without hiding semantics.
create or replace function public.owns_campaign(p_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaigns c
    where c.id = p_campaign_id
      and c.owner_id = auth.uid()
  );
$$;

revoke execute on function public.is_active_user() from public, anon;
revoke execute on function public.is_founder() from public, anon;
revoke execute on function public.is_supporter() from public, anon;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.owns_campaign(uuid) from public, anon;
grant execute on function public.is_active_user() to authenticated;
grant execute on function public.is_founder() to authenticated;
grant execute on function public.is_supporter() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.owns_campaign(uuid) to authenticated;

comment on function public.is_founder() is
  'True only for the caller''s active founder profile.';
comment on function public.is_supporter() is
  'True only for the caller''s active supporter profile.';
comment on function public.owns_campaign(uuid) is
  'Pure caller-to-campaign ownership relation; combine with a role helper.';

-- Refuse to silently legitimize rows created through the pre-0031 bypasses.
-- Operators must explicitly remediate any reported rows before rollout; the
-- migration itself does not guess whether historical records should be
-- corrected or deleted. The write-conflicting locks close the deployment race
-- between this audit and the restrictive policies/RPCs installed below.
do $role_data_preflight$
declare
  v_invalid_campaigns bigint;
  v_invalid_reservations bigint;
begin
  lock table public.profiles,
             public.campaigns,
             public.campaign_reservations
    in share row exclusive mode;

  select count(*)
  into v_invalid_campaigns
  from public.campaigns c
  join public.profiles p on p.id = c.owner_id
  where p.role <> 'founder';

  select count(*)
  into v_invalid_reservations
  from public.campaign_reservations r
  join public.profiles p on p.id = r.supporter_id
  where p.role <> 'supporter';

  if v_invalid_campaigns > 0 or v_invalid_reservations > 0 then
    raise exception
      'role enforcement preflight failed: % non-founder campaign(s), % non-supporter reservation(s)',
      v_invalid_campaigns,
      v_invalid_reservations;
  end if;
end;
$role_data_preflight$;

-- Normalize ACLs that older hosted Supabase projects granted automatically.
-- Modern fresh/local stacks do not recreate those historical defaults, so a
-- policy-only migration would otherwise deny legitimate writes before RLS is
-- even evaluated.
grant insert, update, delete on table public.campaigns to authenticated;
grant insert, update, delete on table public.reward_tiers to authenticated;
grant insert, update, delete on table public.campaign_updates to authenticated;
grant insert, update, delete on table public.campaign_milestones to authenticated;
grant insert, update, delete on table public.team_members to authenticated;
grant select, insert on table public.kyc_documents to authenticated;
grant select on table public.kyc_verifications to authenticated;
grant select on table public.notifications to authenticated;
grant select, insert, update, delete on table public.testimonials to authenticated;
grant select on table public.testimonials to anon;

grant select, insert, update, delete on table public.campaigns to service_role;
grant select, insert, update, delete on table public.reward_tiers to service_role;
grant select, insert, update, delete on table public.campaign_updates to service_role;
grant select, insert, update, delete on table public.campaign_milestones to service_role;
grant select, insert, update, delete on table public.team_members to service_role;
grant select, insert, update, delete on table public.kyc_documents to service_role;
grant select, insert, update, delete on table public.kyc_verifications to service_role;
grant select, insert, update, delete on table public.notifications to service_role;
grant select, insert, update, delete on table public.admin_audit_log to service_role;
grant select, insert, update, delete on table public.testimonials to service_role;

-- ── Campaign and child writes ──────────────────────────────────────────────

drop policy if exists campaigns_write on public.campaigns;
create policy campaigns_write on public.campaigns
  for all to authenticated
  using (
    (select public.is_founder())
    and (select auth.uid()) = owner_id
  )
  with check (
    (select public.is_founder())
    and (select auth.uid()) = owner_id
  );

drop policy if exists tiers_write on public.reward_tiers;
create policy tiers_write on public.reward_tiers
  for all to authenticated
  using (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  )
  with check (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  );

drop policy if exists updates_write on public.campaign_updates;
create policy updates_write on public.campaign_updates
  for all to authenticated
  using (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  )
  with check (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  );

drop policy if exists milestones_write on public.campaign_milestones;
create policy milestones_write on public.campaign_milestones
  for all to authenticated
  using (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  )
  with check (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  );

drop policy if exists team_write on public.team_members;
create policy team_write on public.team_members
  for all to authenticated
  using (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  )
  with check (
    (select public.is_founder())
    and (select public.owns_campaign(campaign_id))
  );

-- ── Supporter-only reservation operations ─────────────────────────────────

-- Preserve 0030's amount/tier validation, locks, one-active-row behavior, and
-- immutable display snapshot refresh. Add only the missing role boundary.
create or replace function public.create_reservation(
  p_campaign_id uuid,
  p_intended_amount numeric,
  p_reward_tier_id uuid default null,
  p_note text default null
)
returns table (reservation_ref text, reservation_id uuid, reward_tier_id uuid)
language plpgsql
security definer
set search_path = ''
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

  -- Serialize authorization with suspension/role changes for this operation.
  perform 1
  from public.profiles p
  where p.id = v_supporter
  for share of p;
  if not found or not public.is_active_user() then
    raise exception 'account is suspended';
  end if;
  if not public.is_supporter() then
    raise exception 'supporter role required';
  end if;

  if p_intended_amount is null or p_intended_amount <= 0 then
    raise exception 'invalid reservation amount';
  end if;
  if p_intended_amount > 10000000000 then
    raise exception 'reservation amount is too large';
  end if;

  perform 1
  from public.campaigns c
  where c.id = p_campaign_id
    and c.status = 'active'
  for share of c;
  if not found then
    raise exception 'campaign is not open for reservations';
  end if;

  perform 1
  from public.campaigns c
  where c.id = p_campaign_id
    and c.owner_id = v_supporter;
  if found then
    raise exception 'owners cannot reserve interest in their own campaign';
  end if;

  if p_reward_tier_id is not null then
    select t.amount_uzs
    into v_tier_amount
    from public.reward_tiers t
    where t.id = p_reward_tier_id
      and t.campaign_id = p_campaign_id
    for share of t;
    if not found then
      raise exception 'reward tier not found for this campaign';
    end if;
    if p_intended_amount < v_tier_amount then
      raise exception 'reservation amount is below the selected reward tier';
    end if;
  end if;

  v_ref := 'RSV-' || upper(
    substr(md5(random()::text || clock_timestamp()::text), 1, 10)
  );

  insert into public.campaign_reservations as reservation (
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
    reward_tier_id = excluded.reward_tier_id,
    note = coalesce(excluded.note, reservation.note),
    campaign_slug_snapshot = excluded.campaign_slug_snapshot,
    campaign_name_snapshot = excluded.campaign_name_snapshot,
    campaign_category_snapshot = excluded.campaign_category_snapshot,
    campaign_funding_goal_snapshot = excluded.campaign_funding_goal_snapshot,
    reward_tier_id_snapshot = excluded.reward_tier_id_snapshot,
    reward_tier_name_snapshot = excluded.reward_tier_name_snapshot,
    reward_tier_description_snapshot = excluded.reward_tier_description_snapshot,
    reward_tier_estimated_delivery_snapshot = excluded.reward_tier_estimated_delivery_snapshot,
    reward_tier_amount_uzs_snapshot = excluded.reward_tier_amount_uzs_snapshot,
    display_snapshot_captured_at = excluded.display_snapshot_captured_at,
    updated_at = now()
  returning reservation.id, reservation.reservation_ref
  into v_id, v_ref;

  return query select v_ref, v_id, p_reward_tier_id;
end;
$$;

create or replace function public.cancel_reservation(p_reservation_id uuid)
returns public.campaign_reservations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_supporter uuid := auth.uid();
  v_row public.campaign_reservations;
begin
  if v_supporter is null then
    raise exception 'not authenticated';
  end if;

  perform 1
  from public.profiles p
  where p.id = v_supporter
  for share of p;
  if not found or not public.is_active_user() then
    raise exception 'account is suspended';
  end if;
  if not public.is_supporter() then
    raise exception 'supporter role required';
  end if;

  update public.campaign_reservations as reservation
  set status = 'cancelled',
      cancelled_at = now(),
      updated_at = now()
  where reservation.id = p_reservation_id
    and reservation.supporter_id = v_supporter
    and reservation.status = 'active'
  returning reservation.* into v_row;

  if not found then
    raise exception 'reservation not found';
  end if;
  return v_row;
end;
$$;

revoke execute on function public.create_reservation(uuid, numeric, uuid, text)
  from public, anon;
revoke execute on function public.cancel_reservation(uuid) from public, anon;
grant execute on function public.create_reservation(uuid, numeric, uuid, text)
  to authenticated;
grant execute on function public.cancel_reservation(uuid) to authenticated;

-- ── KYC self-service writes ────────────────────────────────────────────────

-- Founders and supporters both have an MVP KYC path. Administrators review
-- through admin_review_kyc; they do not use the self-service submission path.
drop policy if exists kyc_documents_owner_insert on public.kyc_documents;
create policy kyc_documents_owner_insert on public.kyc_documents
  for insert to authenticated
  with check (
    (select auth.uid()) = profile_id
    and storage_bucket = 'kyc-documents'
    and split_part(storage_path, '/', 1) = (select auth.uid())::text
    and status = 'pending'
    and reviewed_at is null
    and reviewed_by is null
    and (
      (select public.is_founder())
      or (select public.is_supporter())
    )
  );

drop policy if exists "kyc_docs_storage_insert" on storage.objects;
create policy "kyc_docs_storage_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'kyc-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (
      (select public.is_founder())
      or (select public.is_supporter())
    )
  );

create or replace function public.submit_kyc()
returns public.kyc_verifications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.kyc_verifications;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;

  perform 1
  from public.profiles p
  where p.id = v_uid
  for share of p;
  if not found or not public.is_active_user() then
    raise exception 'account is suspended';
  end if;
  if not (public.is_founder() or public.is_supporter()) then
    raise exception 'founder or supporter role required';
  end if;
  if not exists (
    select 1
    from public.kyc_documents d
    where d.profile_id = v_uid
  ) then
    raise exception 'no documents uploaded';
  end if;

  insert into public.kyc_verifications as verification (
    profile_id, status, documents_submitted, submitted_at
  )
  values (v_uid, 'pending', true, now())
  on conflict (profile_id) do update
  set documents_submitted = true,
      submitted_at = coalesce(verification.submitted_at, now()),
      status = case
        when verification.status = 'rejected' then 'pending'::public.kyc_status
        else verification.status
      end
  returning * into v_row;

  return v_row;
end;
$$;

revoke execute on function public.submit_kyc() from public, anon;
grant execute on function public.submit_kyc() to authenticated;

-- Keep KYC review in the same profile-first lock order as submit_kyc. The
-- verification trigger updates profiles after the KYC row, so taking the
-- target profile's UPDATE lock first prevents review/resubmission deadlocks.
create or replace function public.admin_review_kyc(
  p_profile_id uuid,
  p_decision text,
  p_reason text default null
)
returns public.kyc_verifications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.kyc_verifications;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if p_decision not in ('verified', 'rejected') then
    raise exception 'invalid decision: %', p_decision;
  end if;
  if p_decision = 'rejected'
     and (p_reason is null or btrim(p_reason) = '') then
    raise exception 'a rejection reason is required';
  end if;

  perform 1
  from public.profiles p
  where p.id = p_profile_id
  for update of p;
  if not found then
    raise exception 'user not found';
  end if;

  select k.*
  into v_row
  from public.kyc_verifications k
  where k.profile_id = p_profile_id
  for update of k;
  if not found then
    raise exception 'no kyc request for this user';
  end if;
  if not v_row.documents_submitted then
    raise exception 'documents have not been submitted';
  end if;

  if p_decision = 'verified' then
    update public.kyc_verifications k
    set status = 'verified',
        identity_verified = true,
        address_verified = true,
        verified_at = now(),
        rejected_reason = null
    where k.profile_id = p_profile_id
    returning k.* into v_row;
  else
    update public.kyc_verifications k
    set status = 'rejected',
        identity_verified = false,
        address_verified = false,
        verified_at = null,
        rejected_reason = btrim(p_reason)
    where k.profile_id = p_profile_id
    returning k.* into v_row;
  end if;

  update public.kyc_documents d
  set status = p_decision::public.kyc_status,
      reviewed_at = now(),
      reviewed_by = auth.uid()
  where d.profile_id = p_profile_id
    and d.status = 'pending';

  insert into public.verification_provider_events (
    profile_id, provider, status, details
  )
  values (
    p_profile_id,
    'manual',
    case p_decision
      when 'verified' then 'completed'
      else 'failed'
    end::public.verification_provider_status,
    jsonb_build_object('decision', p_decision, 'reason', p_reason)
  );

  insert into public.notifications (user_id, type, title, message)
  values (
    p_profile_id,
    'kyc_update',
    case p_decision
      when 'verified' then 'Identity verified'
      else 'Verification rejected'
    end,
    case p_decision
      when 'verified' then 'Your identity verification has been approved.'
      else 'Your identity verification was rejected: ' || btrim(p_reason)
    end
  );

  perform public._log_admin_action(
    'review_kyc',
    'kyc_verifications',
    v_row.id,
    jsonb_build_object(
      'profile_id', p_profile_id,
      'decision', p_decision,
      'reason', p_reason
    )
  );

  return v_row;
end;
$$;

revoke execute on function public.admin_review_kyc(uuid, text, text)
  from public, anon;
grant execute on function public.admin_review_kyc(uuid, text, text)
  to authenticated;

-- ── Moderation target validation ───────────────────────────────────────────

-- Takedown and send-back remain available for malformed legacy rows. Only a
-- transition to active requires an active, verified founder owner.
create or replace function public.admin_set_campaign_status(
  p_campaign_id uuid,
  p_new_status public.campaign_status,
  p_reason text default null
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
  if p_new_status = 'active' and not v_owner_verified then
    raise exception 'creator verification is required before approval';
  end if;

  if not (
       (v_from = 'submitted' and p_new_status = 'active')
    or (v_from = 'submitted' and p_new_status = 'draft')
    or (v_from = 'active' and p_new_status = 'cancelled')
    or (v_from = 'cancelled' and p_new_status = 'active')
  ) then
    raise exception 'illegal transition % -> %', v_from, p_new_status;
  end if;
  if p_new_status in ('draft', 'cancelled')
     and (p_reason is null or btrim(p_reason) = '') then
    raise exception 'a reason is required for this transition';
  end if;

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
      'reason', p_reason
    )
  );

  return v_row;
end;
$$;

revoke execute on function public.admin_set_campaign_status(
  uuid, public.campaign_status, text
) from public, anon;
grant execute on function public.admin_set_campaign_status(
  uuid, public.campaign_status, text
) to authenticated;

-- ── Remaining active user-owned writes ─────────────────────────────────────

drop policy if exists notifications_update on public.notifications;
revoke update on table public.notifications from public, anon, authenticated;
grant update (read) on table public.notifications to authenticated;

create policy notifications_update on public.notifications
  for update to authenticated
  using (
    (select auth.uid()) = user_id
    and (select public.is_active_user())
  )
  with check (
    (select auth.uid()) = user_id
    and (select public.is_active_user())
  );

-- Campaign media keeps the existing uploader-UID namespace so the current
-- create/edit flow remains compatible. Campaign-to-object linkage and public
-- URL privacy remain the dedicated Storage-hardening task.
drop policy if exists "campaign_videos_insert" on storage.objects;
drop policy if exists "campaign_videos_update" on storage.objects;
drop policy if exists "campaign_videos_delete" on storage.objects;

create policy "campaign_videos_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  );

create policy "campaign_videos_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  )
  with check (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  );

create policy "campaign_videos_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  );

drop policy if exists "campaign_images_insert" on storage.objects;
drop policy if exists "campaign_images_update" on storage.objects;
drop policy if exists "campaign_images_delete" on storage.objects;

create policy "campaign_images_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  );

create policy "campaign_images_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  )
  with check (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  );

create policy "campaign_images_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
  );

drop policy if exists "avatars_insert" on storage.objects;
drop policy if exists "avatars_update" on storage.objects;
drop policy if exists "avatars_delete" on storage.objects;

create policy "avatars_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_active_user())
  );

create policy "avatars_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_active_user())
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_active_user())
  );

create policy "avatars_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_active_user())
  );
