import { describe, expect, it, vi, beforeEach } from "vitest";

const mockRpc = vi.fn();
const mockMaybeSingle = vi.fn();
const mockSelect = vi.fn(() => ({ maybeSingle: mockMaybeSingle }));
const mockEq = vi.fn(() => ({ select: mockSelect }));
const mockUpdate = vi.fn(() => ({ eq: mockEq }));
const mockFrom = vi.fn(() => ({ update: mockUpdate }));

vi.mock("@/utils/supabase/client", () => ({
  createClient: () => ({ rpc: mockRpc, from: mockFrom }),
}));

const { resubmitCampaign } = await import("@/services/campaign-service");

describe("resubmitCampaign", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits for review when the review gate is on", async () => {
    mockRpc.mockResolvedValue({ data: true, error: null });
    mockMaybeSingle.mockResolvedValue({ data: { id: "c1" }, error: null });

    const result = await resubmitCampaign("my-campaign");

    expect(mockRpc).toHaveBeenCalledWith("review_gate_enabled");
    expect(mockFrom).toHaveBeenCalledWith("campaigns");
    expect(mockUpdate).toHaveBeenCalledWith({ status: "submitted" });
    expect(mockEq).toHaveBeenCalledWith("slug", "my-campaign");
    expect(result).toEqual({ status: "submitted" });
  });

  it("publishes directly when the review gate is off", async () => {
    mockRpc.mockResolvedValue({ data: false, error: null });
    mockMaybeSingle.mockResolvedValue({ data: { id: "c1" }, error: null });

    const result = await resubmitCampaign("my-campaign");

    expect(mockUpdate).toHaveBeenCalledWith({ status: "active" });
    expect(result).toEqual({ status: "active" });
  });

  it("throws when the update matches no row (RLS no-op, not an error)", async () => {
    // The security-relevant case, confirmed live against DEV: an owner-scoped
    // UPDATE whose WHERE clause matches nothing another user owns is a silent
    // no-op under PostgREST — `error` is null and `data` is null. Without the
    // select-back check this would report a false success to the founder.
    mockRpc.mockResolvedValue({ data: true, error: null });
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    await expect(resubmitCampaign("someone-elses-campaign")).rejects.toThrow(
      /not found or not owned/i,
    );
  });

  it("propagates a review-gate lookup failure instead of guessing a status", async () => {
    mockRpc.mockResolvedValue({
      data: null,
      error: { message: "gate unavailable" },
    });

    await expect(resubmitCampaign("my-campaign")).rejects.toMatchObject({
      message: "gate unavailable",
    });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("propagates an update failure", async () => {
    mockRpc.mockResolvedValue({ data: true, error: null });
    mockMaybeSingle.mockResolvedValue({
      data: null,
      error: { message: "status change draft -> active is not allowed" },
    });

    await expect(resubmitCampaign("my-campaign")).rejects.toMatchObject({
      message: "status change draft -> active is not allowed",
    });
  });
});
