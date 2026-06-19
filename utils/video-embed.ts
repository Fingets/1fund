/**
 * Video embed helpers — resolve a user-supplied video URL (YouTube / Vimeo /
 * direct file) to an embeddable URL. Shared by the project hero media.
 */

/** Extract the 11-char video id from a YouTube URL. */
export function getYouTubeVideoId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

/** Extract the numeric video id from a Vimeo URL. */
export function getVimeoVideoId(url: string): string | null {
  const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i;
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

  if (url.match(/\.(mp4|webm|ogg|mov)$/i)) return url;

  return null;
}

/** True when the embed URL points at a direct video file (not an iframe). */
export function isDirectVideo(embedURL: string): boolean {
  return !embedURL.includes("youtube.com") && !embedURL.includes("vimeo.com");
}
