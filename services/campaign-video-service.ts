/**
 * Campaign promo-video uploads to Vercel Blob, authorized by PostgreSQL
 * `campaign-videos` storage policies.
 *
 * Files are stored under the uploader's folder (`<uid>/<timestamp>-<uuid>.<ext>`),
 * which the bucket's RLS policies key on. The returned public URL is what gets
 * persisted to campaigns.video_url — direct-file playback is already handled
 * by utils/video-embed.ts, so an uploaded video renders everywhere a pasted
 * link does.
 */

import { uploadPublicMedia, removePublicMedia } from "@/lib/storage/client";

const BUCKET = "campaign-videos";

/** Per-file cap, enforced here and by the signed Blob upload token. */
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
  const ext = ACCEPTED_VIDEO_TYPES[file.type];
  if (!ext) throw new Error(`Unsupported video type: ${file.type}`);
  return uploadPublicMedia(BUCKET, file, ext);
}
export async function deleteCampaignVideo(url: string): Promise<void> {
  await removePublicMedia(url).catch(() => {});
}
