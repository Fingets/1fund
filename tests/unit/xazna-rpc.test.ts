import { describe, expect, it } from "vitest";

import {
  XAZNA_ERROR,
  parseRpcRequest,
  requireString,
  rpcError,
  rpcSuccess,
} from "@/services/xazna/rpc";
import { deriveState } from "@/services/xazna/invoice";

const future = () => new Date(Date.now() + 60_000).toISOString();
const past = () => new Date(Date.now() - 60_000).toISOString();

describe("xazna JSON-RPC envelope", () => {
  it("echoes the id back with its original JSON type", () => {
    // The instruction's request examples use a string id while the response
    // examples show a number; echoing verbatim satisfies either reading.
    expect(rpcSuccess("1234", { ok: true }).id).toBe("1234");
    expect(rpcSuccess(1234, { ok: true }).id).toBe(1234);
  });

  it("shapes success and error bodies as documented", () => {
    expect(rpcSuccess("1", { message: "success", code: 0 })).toEqual({
      jsonrpc: "2.0",
      id: "1",
      result: { message: "success", code: 0 },
    });
    expect(
      rpcError("1", XAZNA_ERROR.INVOICE_NOT_FOUND, "invoice not found"),
    ).toEqual({
      jsonrpc: "2.0",
      id: "1",
      result: null,
      error: { code: -1, message: "invoice not found" },
    });
  });

  it("pins the documented error catalogue", () => {
    expect(XAZNA_ERROR.INVOICE_NOT_FOUND).toBe(-1);
    expect(XAZNA_ERROR.INVOICE_ALREADY_PAID).toBe(-2);
    expect(XAZNA_ERROR.MERCHANT_UNAVAILABLE).toBe(-3);
    expect(XAZNA_ERROR.UNKNOWN).toBe(-4);
  });

  describe("parseRpcRequest", () => {
    it("accepts a well-formed request", () => {
      const parsed = parseRpcRequest({
        jsonrpc: "2.0",
        method: "get.info",
        id: "1234",
        params: { invoice: "INV1" },
      });
      expect(parsed?.method).toBe("get.info");
      expect(parsed?.id).toBe("1234");
      expect(parsed?.params).toEqual({ invoice: "INV1" });
    });

    it("rejects bodies with no usable method", () => {
      expect(parseRpcRequest(null)).toBeNull();
      expect(parseRpcRequest("nope")).toBeNull();
      expect(parseRpcRequest({ id: "1" })).toBeNull();
    });

    it("normalises a missing or non-scalar id to null", () => {
      expect(parseRpcRequest({ method: "pay" })?.id).toBeNull();
      expect(parseRpcRequest({ method: "pay", id: { a: 1 } })?.id).toBeNull();
    });

    it("ignores array params (JSON-RPC positional form is not used here)", () => {
      expect(
        parseRpcRequest({ method: "pay", id: 1, params: [1, 2] })?.params,
      ).toBeUndefined();
    });
  });

  describe("requireString", () => {
    it("returns trimmed non-empty strings and rejects everything else", () => {
      expect(requireString({ invoice: "  INV1  " }, "invoice")).toBe("INV1");
      expect(requireString({ invoice: "   " }, "invoice")).toBeNull();
      expect(requireString({ invoice: 5 }, "invoice")).toBeNull();
      expect(requireString(undefined, "invoice")).toBeNull();
    });
  });
});

describe("deriveState", () => {
  it("reports a settled invoice as paid", () => {
    expect(deriveState({ status: "paid", expiresAt: past() })).toBe("paid");
  });

  it("keeps a still-payable invoice pending, never failed", () => {
    // Xazna's pay callback can land after the browser redirect — telling the
    // supporter it failed while it may still settle would be wrong.
    expect(deriveState({ status: "created", expiresAt: future() })).toBe(
      "pending",
    );
  });

  it("expires a created invoice once its window has passed", () => {
    expect(deriveState({ status: "created", expiresAt: past() })).toBe(
      "expired",
    );
  });

  it("maps an explicitly expired or cancelled invoice", () => {
    expect(deriveState({ status: "expired", expiresAt: past() })).toBe(
      "expired",
    );
    expect(deriveState({ status: "cancelled", expiresAt: future() })).toBe(
      "not_completed",
    );
  });
});
