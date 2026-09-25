import { expect, test, vi } from "vitest";
const fake = vi.hoisted(() => ({ actor: vi.fn(), storage: vi.fn() }));
vi.mock("@/lib/storage/database", () => ({
  withStorageActor: fake.actor,
  requireSameOrigin: vi.fn(),
  StorageError: class extends Error {},
  storageFailure: vi.fn(),
}));
vi.mock("@/lib/storage/kyc", () => ({ kycStorage: fake.storage }));
import { GET, POST } from "@/app/api/kyc/route";
import { POST as storagePost } from "@/app/api/storage/kyc/route";
import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { ADMIN_NAV_GROUPS } from "@/constants/admin-nav";

test("the shipped pause hides admin navigation and cannot be enabled by provider credentials", () => {
  expect(IDENTITY_VERIFICATION_ENABLED).toBe(false);
  expect(
    ADMIN_NAV_GROUPS.flatMap((group) => group.items).some(
      (item) => item.href === "/admin/kyc",
    ),
  ).toBe(false);
});
test.each([
  ["summary", GET, undefined],
  ["submit", POST, { action: "submit" }],
  ["review", POST, { action: "review" }],
  ["revoke", POST, { action: "revoke" }],
  ["upload", storagePost, { action: "upload" }],
  ["complete", storagePost, { action: "complete" }],
  ["download", storagePost, { action: "download" }],
] as const)(
  "paused %s returns a non-cacheable 404 before touching private data or storage",
  async (_name, handler, body) => {
    const response = await handler(
      new Request(
        "https://1fund.uz/api/kyc",
        body ? { method: "POST", body: JSON.stringify(body) } : undefined,
      ),
    );
    expect(response.status).toBe(404);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(await response.json()).toEqual({ error: "not_found" });
    expect(fake.actor).not.toHaveBeenCalled();
    expect(fake.storage).not.toHaveBeenCalled();
  },
);
