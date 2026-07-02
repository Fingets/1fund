-- 0016: Tighten the campaign-videos bucket (follow-up to 0012, from review).
--
-- 1) 0012's select policy had no `to` clause, so anonymous clients could
--    enumerate the whole bucket through the storage list API. Public-URL
--    playback (/object/public/...) bypasses RLS and needs no select policy at
--    all — scope select to the owner's folder (the owner still needs it for
--    list/remove flows).
-- 2) Drop video/quicktime from the allowed MIME types: iPhone .mov captures
--    (usually HEVC) upload fine but don't play in Firefox and most Chromium
--    builds, leaving supporters a black player. The client-side allowlist in
--    services/campaign-video-service.ts matches.

drop policy "campaign_videos_read" on storage.objects;

create policy "campaign_videos_read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'campaign-videos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

update storage.buckets
  set allowed_mime_types = array['video/mp4', 'video/webm', 'video/ogg']
  where id = 'campaign-videos';
