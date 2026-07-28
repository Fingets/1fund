import { describe, expect, it } from "vitest";

import {
  getVideoEmbedURL,
  getVideoThumbnailURL,
  getVimeoVideoId,
  getYouTubeVideoId,
  isDirectVideo,
} from "@/utils/video-embed";

const YT_ID = "dQw4w9WgXcQ";

describe("getYouTubeVideoId", () => {
  it.each([
    [`https://www.youtube.com/watch?v=${YT_ID}`],
    [`https://youtube.com/watch?v=${YT_ID}`],
    [`https://www.youtube.com/watch?list=PLx&v=${YT_ID}&t=1s`],
    [`https://youtu.be/${YT_ID}`],
    [`https://youtu.be/${YT_ID}?t=30`],
    [`https://www.youtube.com/embed/${YT_ID}`],
    [`https://www.youtube.com/shorts/${YT_ID}`],
    [`https://www.youtube.com/live/${YT_ID}`],
    [`https://www.youtube.com/v/${YT_ID}`],
  ])("extracts the id from %s", (url) => {
    expect(getYouTubeVideoId(url)).toBe(YT_ID);
  });

  it("is host-anchored: non-YouTube URLs never match", () => {
    expect(getYouTubeVideoId(`https://evil.com/v/${YT_ID}`)).toBeNull();
    expect(
      getYouTubeVideoId(`https://notyoutube.com/watch?v=${YT_ID}`),
    ).toBeNull();
  });

  it("rejects ids that are not exactly 11 chars", () => {
    expect(getYouTubeVideoId("https://youtu.be/short")).toBeNull();
  });
});

describe("getVimeoVideoId", () => {
  it("extracts the numeric id from canonical and player URLs", () => {
    expect(getVimeoVideoId("https://vimeo.com/123456789")).toBe("123456789");
    expect(getVimeoVideoId("https://player.vimeo.com/video/123456789")).toBe(
      "123456789",
    );
  });

  it("is host-anchored", () => {
    expect(getVimeoVideoId("https://notvimeo.com/123456789")).toBeNull();
  });
});

describe("getVideoEmbedURL", () => {
  it("resolves YouTube URLs to the embed player", () => {
    expect(getVideoEmbedURL(`https://youtu.be/${YT_ID}`)).toBe(
      `https://www.youtube.com/embed/${YT_ID}`,
    );
  });

  it("resolves Vimeo URLs to the player", () => {
    expect(getVideoEmbedURL("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789",
    );
  });

  it("passes direct video files through, including query strings (Supabase Storage)", () => {
    const direct =
      "https://xyz.supabase.co/storage/v1/object/public/campaign-videos/u1/pitch.mp4?t=123";
    expect(getVideoEmbedURL(direct)).toBe(direct);
    expect(getVideoEmbedURL("https://cdn.example.com/video.webm")).toBe(
      "https://cdn.example.com/video.webm",
    );
  });

  it("returns null for empty or unrecognized URLs", () => {
    expect(getVideoEmbedURL("")).toBeNull();
    expect(getVideoEmbedURL("https://example.com/page")).toBeNull();
  });
});

describe("getVideoThumbnailURL", () => {
  it("returns the YouTube hqdefault poster", () => {
    expect(getVideoThumbnailURL(`https://youtu.be/${YT_ID}`)).toBe(
      `https://i.ytimg.com/vi/${YT_ID}/hqdefault.jpg`,
    );
  });

  it("returns null for non-YouTube URLs", () => {
    expect(getVideoThumbnailURL("https://vimeo.com/123456789")).toBeNull();
    expect(
      getVideoThumbnailURL("https://cdn.example.com/video.mp4"),
    ).toBeNull();
  });
});

describe("isDirectVideo", () => {
  it("distinguishes direct files from iframe embeds", () => {
    expect(isDirectVideo("https://cdn.example.com/video.mp4")).toBe(true);
    expect(isDirectVideo(`https://www.youtube.com/embed/${YT_ID}`)).toBe(false);
    expect(isDirectVideo("https://player.vimeo.com/video/123456789")).toBe(
      false,
    );
  });
});
