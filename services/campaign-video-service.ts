/**
 * Campaign promo-video uploads — Supabase Storage `campaign-videos` bucket
 * (created in migration 0012).
 *
 * Files are stored under the uploader's folder (`<uid>/<timestamp>-<uuid>.<ext>`),
 * which the bucket's RLS policies key on. The returned public URL is what gets
 * persisted to campaigns.video_url — direct-file playback is already handled
 * by utils/video-embed.ts, so an uploaded video renders everywhere a pasted
 * link does.
 */

import { createClient } from "@/utils/supabase/client";

const BUCKET = "campaign-videos";

/** Per-file cap, enforced client-side and by the bucket's file_size_limit. */
export const MAX_VIDEO_MB = 50;
export const MAX_VIDEO_BYTES = MAX_VIDEO_MB * 1024 * 1024;

/**
 * MIME types the bucket accepts, mapped to the stored file extension.
 * No video/quicktime: iPhone .mov captures (usually HEVC) upload fine but
 * don't play in Firefox and most Chromium builds, leaving supporters a black
 * player — better to reject at pick time with a clear message.
 */
export const ACCEPTED_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/ogg": "ogg",
};

/** `accept` attribute value for the video file input. */
export const VIDEO_FILE_ACCEPT = Object.keys(ACCEPTED_VIDEO_TYPES).join(",");

/**
 * Pre-upload check; returns a toast message key under
 * founderProjects.create.toasts, or null when the file is acceptable.
 */
export function validateVideoFile(
  file: File,
): "videoUnsupportedType" | "videoTooLarge" | null {
  if (!ACCEPTED_VIDEO_TYPES[file.type]) return "videoUnsupportedType";
  if (file.size > MAX_VIDEO_BYTES) return "videoTooLarge";
  return null;
}

/** Upload a founder's promo video; resolves to the file's public URL. */
export async function uploadCampaignVideo(file: File): Promise<string> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const ext = ACCEPTED_VIDEO_TYPES[file.type];
  if (!ext) throw new Error(`Unsupported video type: ${file.type}`);

  const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "3600",
  });
  if (error) throw error;

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/**
 * Best-effort cleanup of an uploaded video once it's been replaced, removed,
 * or orphaned by a failed save. No-op for external URLs (YouTube/Vimeo/other
 * hosts), skipped while any campaign still references the URL (founders can
 * paste an uploaded video's URL into another of their campaigns), and never
 * throws — a leftover object must not fail the save flow that triggered it.
 */
export async function deleteCampaignVideo(url: string): Promise<void> {
  try {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const idx = url.indexOf(marker);
    if (idx === -1) return;
    const path = decodeURIComponent(
      url.slice(idx + marker.length).split("?")[0],
    );

    const supabase = createClient();
    const { count, error } = await supabase
      .from("campaigns")
      .select("id", { count: "exact", head: true })
      .eq("video_url", url);
    if (error || (count ?? 0) > 0) return;

    await supabase.storage.from(BUCKET).remove([path]);
  } catch {
    // best-effort only
  }
}
