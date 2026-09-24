import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ rpc: vi.fn(), getInvoice: vi.fn() }));
vi.mock("@/utils/backend/admin", () => ({ createAdminClient: () => api }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
import { POST } from "@/app/api/payments/xazna/route";
function request(method: string, params: object, authenticated = true) {
  return new Request("https://example.test/api/payments/xazna", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(authenticated
        ? {
            authorization:
              "Basic " +
              Buffer.from("fixture-user:fixture-password").toString("base64"),
          }
        : {}),
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: "bank-123", method, params }),
  });
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_PAYMENTS_ENABLED", "true");
  vi.stubEnv("XAZNA_MERCHANT_ID", "test-merchant");
  vi.stubEnv("XAZNA_API_USERNAME", "fixture-user");
  vi.stubEnv("XAZNA_API_PASSWORD", "fixture-password");
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://example.test");
});
afterEach(() => vi.unstubAllEnvs());
describe("real bank callback boundary", () => {
  it("missing credentials produces an error and cannot settle", async () => {
    vi.stubEnv("XAZNA_API_PASSWORD", "");
    const r = await POST(request("pay", {}));
    expect(r.status).toBe(503);
    expect(api.rpc).not.toHaveBeenCalled();
  });
  it("rejects unauthenticated callbacks before touching the database", async () => {
    expect((await POST(request("pay", {}, false))).status).toBe(401);
    expect(api.rpc).not.toHaveBeenCalled();
  });
  it("rejects invalid amounts without creating ledger entries", async () => {
    const r = await POST(
      request("pay", {
        invoice: "INV12345678",
        xaznaTransactionId: "bank-ref",
        amount: -1,
      }),
    );
    expect((await r.json()).error).toBeDefined();
    expect(api.rpc).not.toHaveBeenCalled();
  });
  it.each(["paid", "duplicate"])(
    "acknowledges %s only after the trusted database result",
    async (outcome) => {
      api.rpc.mockResolvedValue({ data: [{ outcome }], error: null });
      const r = await POST(
        request("pay", {
          invoice: "INV12345678",
          xaznaTransactionId: "bank-ref",
          amount: 100000,
        }),
      );
      expect(await r.json()).toEqual({
        jsonrpc: "2.0",
        id: "bank-123",
        result: { message: "success", code: 0 },
      });
      expect(api.rpc).toHaveBeenCalledWith(
        "xazna_apply_payment",
        expect.objectContaining({
          p_amount_minor: 100000,
          p_invoice: "INV12345678",
        }),
      );
    },
  );
  it("a mismatched bank amount never returns success", async () => {
    api.rpc.mockResolvedValue({ data: [{ outcome: "mismatch" }], error: null });
    const r = await POST(
      request("pay", {
        invoice: "INV12345678",
        xaznaTransactionId: "bank-ref",
        amount: 200000,
      }),
    );
    expect((await r.json()).error).toBeDefined();
  });
  it("reports an actual database error without exposing its details", async () => {
    api.rpc.mockResolvedValue({
      data: null,
      error: new Error("private database details"),
    });
    const r = await POST(
      request("pay", {
        invoice: "INV12345678",
        xaznaTransactionId: "bank-ref",
        amount: 100000,
      }),
    );
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain("private database details");
  });
  it("check reflects the stored payment state", async () => {
    api.getInvoice.mockResolvedValue({
      data: { status: "paid", xazna_transaction_id: "bank-ref" },
    });
    const r = await POST(request("check", { xaznaTransactionId: "bank-ref" }));
    expect((await r.json()).result).toEqual({
      xaznaTransactionId: "bank-ref",
      success: true,
    });
  });
});
