import { describe, expect, it } from "vitest";
import { GET } from "@/app/auth/confirm/route";
describe("Legacy email links after backend cutover", () => {
  it.each([
    "",
    "?confirmed=1",
    "?code=forged&type=signup",
    "?token_hash=forged&type=recovery",
    "?next=https://evil.example",
  ])("does not trust callback parameters: %s", (query) => {
    const response = GET(
      new Request(`https://app.example/auth/confirm${query}`),
    );
    expect(response.headers.get("location")).toBe(
      "https://app.example/login?error=confirm_failed",
    );
  });
});
