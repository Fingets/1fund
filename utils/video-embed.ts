/**
 * Video embed helpers — resolve a user-supplied video URL (YouTube / Vimeo /
 * direct file) to an embeddable URL. Shared by the project hero media.
 */

/** Extract the 11-char video id from a YouTube URL (host-anchored — a
 * non-YouTube URL that merely contains `v/<11 chars>` must not match). */
export function getYouTubeVideoId(url: string): string | null {
  const regExp =
    /(?:^|\/|\.)(?:youtube\.com\/(?:watch\?(?:.*&)?v=|(?:v|embed|shorts|live)\/)|youtu\.be\/)([\w-]{11})(?=[#&?/]|$)/i;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

/** Extract the numeric video id from a Vimeo URL (host-anchored). */
export function getVimeoVideoId(url: string): string | null {
  const regExp = /(?:^|\/|\.)vimeo\.com\/(?:.*\/)?(\d+)(?=[#&?/]|$)/i;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

/** Resolve a video URL to an embed URL (or the raw URL for direct files). */
export function getVideoEmbedURL(url: string): string | null {
  if (!url) return null;

  const youtubeId = getYouTubeVideoId(url);
  if (youtubeId) return `https://www.youtube.com/embed/${youtubeId}`;

  const vimeoId = getVimeoVideoId(url);
  if (vimeoId) return `https://player.vimeo.com/video/${vimeoId}`;

  // Direct file — tolerate a query string (e.g. Supabase Storage URLs).
  if (url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i)) return url;

  return null;
}

/** Static poster image for a video URL (YouTube only; null otherwise). */
export function getVideoThumbnailURL(url: string): string | null {
  const youtubeId = getYouTubeVideoId(url);
  if (youtubeId) return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
  return null;
}

/** True when the embed URL points at a direct video file (not an iframe). */
export function isDirectVideo(embedURL: string): boolean {
  return !embedURL.includes("youtube.com") && !embedURL.includes("vimeo.com");
}
