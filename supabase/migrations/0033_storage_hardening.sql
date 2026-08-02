-- 0033: Storage policy hardening (PR 1E) for the four active MVP buckets.
--
-- Bucket inventory (public/private, writer, path convention):
--   campaign-images  public   founder (own folder)   <uid>/<ts>-<uuid>.<ext>
--   campaign-videos  public   founder (own folder)   <uid>/<ts>-<uuid>.<ext>
--   avatars          public   any active user (own)  <uid>/<ts>-<uuid>.<ext>
--   kyc-documents    private  founder/supporter (own) <uid>/<ts>-<type>-<name>
--
-- 0012/0016/0021/0024 created the buckets and folder-scoped policies; 0031
-- added the role/active-status boundary on every write (is_founder() for
-- campaign media, is_active_user() for avatars, is_founder()-or-is_supporter()
-- for KYC). That closed AUTH/ROLE/STATUS coverage for Storage. This migration
-- closes the remaining path-validation gap on the three PUBLIC buckets: the
-- write policies checked bucket + owner folder + role, but never that the
-- object's extension actually matches an allowed type for that bucket. The
-- app always derives the extension from its own accepted-MIME map, so nothing
-- legitimate is rejected; a direct API call could otherwise declare an
-- allowed Content-Type while naming the object something else entirely
-- (bucket-level allowed_mime_types validates the declared header, not the
-- name). kyc-documents is intentionally excluded: it is private (no public
-- URL, no browser-rendering risk from a mismatched name) and its path
-- preserves the user's original filename by design (services/kyc-document-
-- service.ts), which legitimately varies from the declared MIME type.
--
-- Object-to-campaign linkage and moving the public buckets to signed-URL
-- private delivery remain explicitly deferred — see DECISIONS.md ADR-012.
-- Both are a media/delivery redesign, which 06-storage-hardening.md excludes
-- from this task's scope.

drop policy if exists "campaign_images_insert" on storage.objects;
create policy "campaign_images_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'campaign-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
    and name ~* '\.(jpe?g|png|webp)$'
  );

drop policy if exists "campaign_images_update" on storage.objects;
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
    and name ~* '\.(jpe?g|png|webp)$'
  );

drop policy if exists "campaign_videos_insert" on storage.objects;
create policy "campaign_videos_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_founder())
    and name ~* '\.(mp4|webm|ogg)$'
  );

drop policy if exists "campaign_videos_update" on storage.objects;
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
    and name ~* '\.(mp4|webm|ogg)$'
  );

drop policy if exists "avatars_insert" on storage.objects;
create policy "avatars_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.is_active_user())
    and name ~* '\.(jpe?g|png|webp)$'
  );

drop policy if exists "avatars_update" on storage.objects;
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
    and name ~* '\.(jpe?g|png|webp)$'
  );
