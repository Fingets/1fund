-- 0012: Storage bucket for founder-uploaded campaign promo videos.
--
-- Founders can either paste a video link (YouTube/Vimeo/direct file) or upload
-- a video file; uploads land in this bucket and the file's public URL is
-- stored in campaigns.video_url (rendering already handles direct-file URLs
-- via utils/video-embed.ts).
--
-- Objects are namespaced by uploader: <auth.uid()>/<filename>. The folder
-- prefix is what the write policies key on, so a founder can only create /
-- replace / delete files in their own folder. The bucket is public (promo
-- videos are public marketing content) with a 50 MiB per-file cap and
-- video-only MIME types — both also enforced client-side for friendlier errors.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'campaign-videos',
  'campaign-videos',
  true,
  52428800, -- 50 MiB
  array['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- storage.objects has RLS enabled by default; without policies every API
-- access is rejected (same silent-fail behavior as the app tables).

create policy "campaign_videos_read"
  on storage.objects for select
  using (bucket_id = 'campaign-videos');

create policy "campaign_videos_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "campaign_videos_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "campaign_videos_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
