import { describe, expect, it, vi } from "vitest";
vi.mock("@/constants/features", () => ({ PAYMENTS_ENABLED: true }));
const create = vi.hoisted(() => vi.fn());
vi.mock("@/services/xazna/invoice", () => ({
  createXaznaInvoice: create,
  XaznaUnavailableError: class extends Error {},
}));
import { createXaznaCheckout } from "@/app/supporter/payments/_actions/create-checkout";
import { XaznaUnavailableError } from "@/services/xazna/invoice";
describe("enabled checkout", () => {
  it("surfaces missing bank setup as an error without a fabricated payment", async () => {
    create.mockRejectedValue(new XaznaUnavailableError([], []));
    expect(
      await createXaznaCheckout({ campaignId: "campaign", amountUzs: 1000 }),
    ).toEqual({ ok: false, error: "unavailable" });
  });
  it("surfaces database or eligibility failure", async () => {
    create.mockRejectedValue(new Error("connection failed"));
    expect(
      await createXaznaCheckout({ campaignId: "campaign", amountUzs: 1000 }),
    ).toEqual({ ok: false, error: "failed" });
  });
  it("returns only the checkout of the persisted invoice", async () => {
    create.mockResolvedValue({
      invoice: "INV12345678",
      checkoutUrl: "https://pay.xazna.uz/billing/universal?invoice=INV12345678",
    });
    const r = await createXaznaCheckout({
      campaignId: "campaign",
      amountUzs: 1000,
    });
    expect(r.ok).toBe(true);
    expect(create).toHaveBeenLastCalledWith({
      campaignId: "campaign",
      amountMinor: 100000,
      rewardTierId: null,
    });
  });
});
