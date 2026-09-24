import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  invoice: vi.fn(),
  invite: vi.fn(),
}));
vi.mock("@/utils/backend/server", () => ({
  createClient: async () => ({ from: mocks.from }),
}));

import { getXaznaPaymentStatus } from "@/services/xazna/invoice";

const INVOICE = "INV0123456789abcdef0123456789abcd";
const LINK = "https://t.me/+PrivateGroup";
const row = {
  invoice: INVOICE,
  status: "paid",
  amount_minor: 100_000,
  currency: "UZS",
  campaign_id: "campaign-id",
  paid_at: "2026-09-24T00:00:00Z",
  expires_at: "2099-01-01T00:00:00Z",
  campaigns: { name: "Project", slug: "project" },
  pledges: { txn_ref: "TXN-CONFIRMED" },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.invoice.mockResolvedValue({ data: row, error: null });
  mocks.invite.mockResolvedValue({ data: { invite_link: LINK }, error: null });
  mocks.from.mockImplementation((table: string) => ({
    select: () => ({
      eq: () => ({
        maybeSingle: table === "xazna_invoices" ? mocks.invoice : mocks.invite,
      }),
    }),
  }));
});

describe("payment confirmation and private group access", () => {
  it("returns the RLS-authorized group for a confirmed payment", async () => {
    const result = await getXaznaPaymentStatus(INVOICE);
    expect(result.state).toBe("paid");
    expect(result.record?.telegramLink).toBe(LINK);
    expect(mocks.from.mock.calls.map(([table]) => table)).toEqual([
      "xazna_invoices",
      "campaign_telegram_channels",
    ]);
  });

  it.each(["created", "cancelled", "expired"])(
    "never requests the invite for a %s invoice",
    async (status) => {
      mocks.invoice.mockResolvedValue({
        data: { ...row, status },
        error: null,
      });
      const result = await getXaznaPaymentStatus(INVOICE);
      expect(result.state).not.toBe("paid");
      expect(result.record?.telegramLink).toBeNull();
      expect(mocks.invite).not.toHaveBeenCalled();
    },
  );

  it("does not reveal any invite for another user's or a missing invoice", async () => {
    mocks.invoice.mockResolvedValue({ data: null, error: null });
    expect(await getXaznaPaymentStatus(INVOICE)).toEqual({
      state: "not_found",
      record: null,
    });
    expect(mocks.invite).not.toHaveBeenCalled();
  });

  it.each([
    { data: null, error: null },
    { data: null, error: new Error("invite temporarily unavailable") },
  ])(
    "preserves paid status when the invite is missing or unavailable",
    async (invite) => {
      mocks.invite.mockResolvedValue(invite);
      const result = await getXaznaPaymentStatus(INVOICE);
      expect(result.state).toBe("paid");
      expect(result.record?.telegramLink).toBeNull();
      expect(result.record?.txnRef).toBe("TXN-CONFIRMED");
    },
  );

  it("does not misreport a database outage as a missing payment", async () => {
    mocks.invoice.mockResolvedValue({
      data: null,
      error: new Error("database unavailable"),
    });
    await expect(getXaznaPaymentStatus(INVOICE)).rejects.toThrow(
      "database unavailable",
    );
    expect(mocks.invite).not.toHaveBeenCalled();
  });
});
