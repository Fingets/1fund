-- Only trusted server completion/import code may attest physical object state.
-- User-writable upload intents and JSON metadata cannot forge this ledger.
create table storage.verified_kyc_objects (
  name text primary key, owner uuid not null references identity.legacy_users(id),
  document_type text not null, mime_type text not null, size_bytes bigint not null,
  original_name text, verified_at timestamptz not null default now()
);
revoke all on storage.verified_kyc_objects from public, anon, authenticated;
create function storage.has_verified_kyc_object(p_path text, p_type text, p_mime text, p_size bigint, p_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select from storage.verified_kyc_objects o
    where o.name = p_path and o.owner = auth.uid()
      and o.document_type = p_type and o.mime_type = p_mime
      and o.size_bytes = p_size and o.original_name is not distinct from p_name);
$$;
revoke all on function storage.has_verified_kyc_object(text,text,text,bigint,text) from public;
grant execute on function storage.has_verified_kyc_object(text,text,text,bigint,text) to authenticated;
create policy kyc_requires_verified_object on public.kyc_documents as restrictive for insert to authenticated
  with check (storage.has_verified_kyc_object(storage_path, document_type, mime_type, size_bytes, original_name));
