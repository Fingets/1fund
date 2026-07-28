-- 0024: Storage buckets for real image uploads — campaign gallery + team
-- photos (`campaign-images`) and profile pictures (`avatars`). Closes the
-- last simulated-upload surfaces (the create/edit forms' "Mock upload" image
-- button and the base64-data-URL team photos).
--
-- Mirrors the campaign-videos bucket pattern (0012 + the 0016 hardening):
-- objects are namespaced by uploader (<auth.uid()>/<filename>), the write
-- policies key on that folder prefix, and select is owner-scoped — public-URL
-- rendering (/object/public/...) bypasses RLS, so no anon select policy is
-- needed and anonymous clients cannot enumerate the buckets. Both buckets are
-- public with per-file caps + image-only MIME allowlists, also enforced
-- client-side in services/image-upload-service.ts for friendlier errors.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('campaign-images', 'campaign-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars',         'avatars',         true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- storage.objects has RLS enabled by default; without policies every API
-- access is rejected (same silent-fail behavior as the app tables).
-- drop-if-exists keeps the whole file idempotent (the bucket insert above
-- already upserts), so a re-run against an already-migrated database is safe.

drop policy if exists "campaign_images_read" on storage.objects;
drop policy if exists "campaign_images_insert" on storage.objects;
drop policy if exists "campaign_images_update" on storage.objects;
drop policy if exists "campaign_images_delete" on storage.objects;
drop policy if exists "avatars_read" on storage.objects;
drop policy if exists "avatars_insert" on storage.objects;
drop policy if exists "avatars_update" on storage.objects;
drop policy if exists "avatars_delete" on storage.objects;

create policy "campaign_images_read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "campaign_images_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "campaign_images_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "campaign_images_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "avatars_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
