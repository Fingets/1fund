/**
 * Image uploads to Vercel Blob: `campaign-images` (gallery + team photos)
 * and `avatars` (profile pictures), authorized by PostgreSQL storage policies.
 *
 * Mirrors services/campaign-video-service.ts: files are stored under the
 * uploader's folder (`<uid>/<timestamp>-<uuid>.<ext>`), which the bucket
 * policies key on, and the returned public URL is what gets persisted
 * (campaigns.image_urls / team_members.image_url / profiles.avatar_url).
 */

import { uploadPublicMedia, removePublicMedia } from "@/lib/storage/client";
import type { MediaBucket } from "@/lib/storage/policy";

const CAMPAIGN_BUCKET = "campaign-images";
const AVATAR_BUCKET = "avatars";

/** Per-file caps, enforced here and by the signed Blob upload token. */
export const MAX_IMAGE_MB = 5;
export const MAX_AVATAR_MB = 2;

/** Gallery size cap per campaign, enforced in the create/edit forms. */
export const MAX_CAMPAIGN_IMAGES = 6;

/** MIME types the buckets accept, mapped to the stored file extension. */
export const ACCEPTED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** `accept` attribute value for image file inputs. */
export const IMAGE_FILE_ACCEPT = Object.keys(ACCEPTED_IMAGE_TYPES).join(",");

/**
 * Pre-upload check; returns a message key (resolved by the caller in its own
 * namespace), or null when the file is acceptable.
 */
export function validateImageFile(
  file: File,
  maxMB: number = MAX_IMAGE_MB,
): "imageUnsupportedType" | "imageTooLarge" | null {
  if (!ACCEPTED_IMAGE_TYPES[file.type]) return "imageUnsupportedType";
  if (file.size > maxMB * 1024 * 1024) return "imageTooLarge";
  return null;
}

async function uploadTo(bucket: MediaBucket, file: File): Promise<string> {
  const ext = ACCEPTED_IMAGE_TYPES[file.type];
  if (!ext) throw new Error(`Unsupported image type: ${file.type}`);
  return uploadPublicMedia(bucket, file, ext);
}
/** Upload a campaign gallery image or team member photo; resolves to the public URL. */
export function uploadCampaignImage(file: File): Promise<string> {
  return uploadTo(CAMPAIGN_BUCKET, file);
}

/** Upload a profile picture; resolves to the public URL. */
export function uploadAvatar(file: File): Promise<string> {
  return uploadTo(AVATAR_BUCKET, file);
}

/** Cleanup is authorized on the server by the existing database policies. */
export async function deleteCampaignImage(url: string): Promise<void> {
  await removePublicMedia(url).catch(() => {});
}
export async function deleteAvatar(url: string): Promise<void> {
  await removePublicMedia(url).catch(() => {});
}
