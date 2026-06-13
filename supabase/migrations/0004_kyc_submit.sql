-- ════════════════════════════════════════════════════════════════════════════
-- E2.13 — KYC submit
--
-- kyc_verifications has a read-only RLS surface (0001 ships only kyc_read; no
-- write policy) BY DESIGN — the schema comment says "users can't self-verify".
-- But a user must be able to SUBMIT (or re-submit) their verification request.
-- So the submit runs through a SECURITY DEFINER function that upserts ONLY the
-- submission fields and can NEVER touch the verifier-controlled columns
-- (identity_verified / address_verified / accredited / verified_at / provider).
-- A client supabase.from('kyc_verifications').update(...) would be silently
-- rejected by RLS; this RPC is the single sanctioned write path.
--
-- handle_new_user does NOT create a kyc row, so this is the row's first writer.
-- unique(profile_id) makes re-submit idempotent (on conflict). A rejected row
-- re-opens to 'pending'; a verified row is never downgraded.
-- ════════════════════════════════════════════════════════════════════════════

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

grant execute on function submit_kyc() to authenticated;
