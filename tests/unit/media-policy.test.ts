import { describe, expect, it } from "vitest";
import { parseMediaPath } from "@/lib/storage/policy";
const user = "11111111-1111-4111-8111-111111111111";
const file = "22222222-2222-4222-8222-222222222222";
describe("Media upload scope", () => {
  it("allows a known bucket in the caller’s folder", () => {
    expect(
      parseMediaPath(`avatars/${user}/${file}.png`, user).policy.limit,
    ).toBe(2097152);
  });
  it.each([
    `avatars/other/${file}.png`,
    `kyc-documents/${user}/${file}.png`,
    `avatars/${user}/${file}.html`,
    `avatars/${user}/../${file}.png`,
    `__proto__/${user}/${file}.png`,
  ])("rejects path %s", (path) => {
    expect(() => parseMediaPath(path, user)).toThrow();
  });
});
