vi.mock("@/constants/features", () => ({ PAYMENTS_ENABLED: false }));
import { describe, expect, it, vi } from "vitest";

import { createXaznaCheckout } from "@/app/supporter/payments/_actions/create-checkout";

// NEXT_PUBLIC_PAYMENTS_ENABLED is unset in the test environment (mirrors the
// production default), so constants/features.ts#PAYMENTS_ENABLED is false and
// the action must short-circuit before ever touching Supabase or minting a
// checkout URL.
describe("createXaznaCheckout (PAYMENTS_ENABLED off)", () => {
  it("returns a safe unavailable result without an amount or checkout URL", async () => {
    const result = await createXaznaCheckout({
      campaignId: "00000000-0000-0000-0000-000000000000",
      amountUzs: 100_000,
    });

    expect(result).toEqual({ ok: false, error: "unavailable" });
    expect("checkoutUrl" in result).toBe(false);
  });

  it("stays unavailable even for an invalid amount, never reaching amount validation", async () => {
    const result = await createXaznaCheckout({
      campaignId: "00000000-0000-0000-0000-000000000000",
      amountUzs: -1,
    });

    expect(result).toEqual({ ok: false, error: "unavailable" });
  });
});
