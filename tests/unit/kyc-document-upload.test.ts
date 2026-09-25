import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/utils/backend/client", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/auth/client", () => ({ getCurrentUser: vi.fn() }));

import {
  kycUploadErrorKey,
  uploadKycDocument,
  validateKycDocumentFile,
} from "@/services/kyc-document-service";

const fetchMock = vi.fn();
const uploadUrl = "https://private-storage.example.test/signed-put";
const doc = {
  id: "doc-1",
  profile_id: "founder-1",
  storage_path: "founder-1/document-1",
  document_type: "passport",
  original_name: "Passport.PDF",
  mime_type: "application/pdf",
  size_bytes: 9,
  status: "pending",
  created_at: "2026-09-25",
};

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  fetchMock
    .mockResolvedValueOnce(
      Response.json({ url: uploadUrl, storagePath: doc.storage_path }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 200 }))
    .mockResolvedValueOnce(Response.json(doc));
});
afterEach(() => vi.unstubAllGlobals());

describe("private KYC upload flow", () => {
  it("infers omitted PDF MIME only after checking its signature, and uploads directly to private storage", async () => {
    const file = new File(["%PDF-1.4\n"], "Passport.PDF");
    const result = await uploadKycDocument(file, "passport");
    const request = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(request).toEqual({
      action: "upload",
      documentType: "passport",
      originalName: "Passport.PDF",
      mimeType: "application/pdf",
      sizeBytes: file.size,
    });
    expect(fetchMock.mock.calls[1]).toEqual([
      uploadUrl,
      {
        method: "PUT",
        headers: { "Content-Type": "application/pdf", "If-None-Match": "*" },
        body: file,
      },
    ]);
    expect(JSON.parse(fetchMock.mock.calls[2][1].body)).toEqual({
      action: "complete",
      storagePath: doc.storage_path,
    });
    expect(result).toMatchObject({ id: "doc-1", status: "pending" });
  });

  it("rejects a renamed unsupported file before requesting storage", async () => {
    await expect(
      uploadKycDocument(new File(["<html>"], "passport.pdf"), "passport"),
    ).rejects.toThrow("docUnsupportedType");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an empty file before requesting storage", async () => {
    const file = new File([], "passport.pdf", { type: "application/pdf" });
    expect(validateKycDocumentFile(file)).toBe("docEmpty");
    await expect(uploadKycDocument(file, "passport")).rejects.toThrow(
      "docEmpty",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [401, "uploadSessionExpired"],
    [403, "uploadForbidden"],
    [413, "docTooLarge"],
    [503, "uploadUnavailable"],
  ])(
    "preserves the API status %s for actionable error copy",
    async (status, key) => {
      fetchMock
        .mockReset()
        .mockResolvedValueOnce(
          Response.json({ error: "Document request failed" }, { status }),
        );
      const error = await uploadKycDocument(
        new File(["%PDF-1.4\n"], "passport.pdf"),
        "passport",
      ).catch((error) => error);
      expect(kycUploadErrorKey(error)).toBe(key);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    },
  );

  it("does not attempt PUT or completion without an issued path", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(Response.json({ url: uploadUrl }));
    await expect(
      uploadKycDocument(new File(["%PDF-1.4\n"], "passport.pdf"), "passport"),
    ).rejects.toThrow("uploadFailed");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not register a failed PUT", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(
        Response.json({ url: uploadUrl, storagePath: doc.storage_path }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(
      uploadKycDocument(new File(["%PDF-1.4\n"], "passport.pdf"), "passport"),
    ).rejects.toThrow("uploadForbidden");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("distinguishes a completion failure after successful PUT", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(
        Response.json({ url: uploadUrl, storagePath: doc.storage_path }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(
        Response.json({ error: "Storage request failed" }, { status: 500 }),
      );
    await expect(
      uploadKycDocument(new File(["%PDF-1.4\n"], "passport.pdf"), "passport"),
    ).rejects.toThrow("uploadMetadataFailed");
  });

  it("requires completed metadata before reporting success", async () => {
    fetchMock
      .mockReset()
      .mockResolvedValueOnce(
        Response.json({ url: uploadUrl, storagePath: doc.storage_path }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(Response.json(null));
    await expect(
      uploadKycDocument(new File(["%PDF-1.4\n"], "passport.pdf"), "passport"),
    ).rejects.toThrow("uploadMetadataFailed");
  });
});

describe("safe upload messages", () => {
  it.each([
    [new TypeError("Failed to fetch"), "uploadNetworkFailed"],
    [{ message: "private internal detail" }, "uploadFailed"],
    [{ code: "42501", message: "permission denied" }, "uploadForbidden"],
    [
      { message: "mime type image/heic is not supported" },
      "docUnsupportedType",
    ],
  ])("maps errors without exposing internal details", (error, key) => {
    expect(kycUploadErrorKey(error)).toBe(key);
  });
});
