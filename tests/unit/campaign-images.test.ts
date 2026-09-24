import { describe, expect, it } from "vitest";
import { campaignImages } from "@/utils/campaign-images";

describe("campaign cover and gallery selection", () => {
  it("shows saved gallery uploads even when there is no legacy thumbnail", () => {
    expect(campaignImages(["cover.png", "second.png"], null)).toEqual([
      "cover.png",
      "second.png",
    ]);
  });
  it("keeps the full gallery instead of replacing it with an old thumbnail", () => {
    expect(campaignImages(["new-cover.png", "second.png"], "old.png")).toEqual([
      "new-cover.png",
      "second.png",
    ]);
  });
  it("filters invalid gallery entries before choosing the cover", () => {
    expect(campaignImages([null, 4, "", " ", "cover.png"])).toEqual([
      "cover.png",
    ]);
  });
  it("falls back for legacy or empty galleries", () => {
    expect(campaignImages(null, "old.png")).toEqual(["old.png"]);
    expect(campaignImages([], "old.png")).toEqual(["old.png"]);
    expect(campaignImages({ invalid: true })).toEqual([]);
  });
});
