/**
 * JSON-RPC 2.0 contract for the merchant API Xazna calls.
 *
 * Shapes and error codes are taken verbatim from the bank's integration
 * instruction; nothing is invented. Where the document is ambiguous the
 * ambiguity is encoded here explicitly rather than silently resolved:
 *
 *  - `id`: the request examples use a string ("1234") while the response
 *    examples show a number (1234). We echo back exactly what we received,
 *    preserving its JSON type, which satisfies either reading.
 *  - `pay` params: the parameter table lists only `xaznaTransactionId`, but the
 *    worked example also sends `invoice` and `amount`. We require all three —
 *    we cannot settle an invoice we cannot identify — and reject with the
 *    documented error otherwise.
 *  - `pay` `code`: the table says String, the example shows `0` (number). We
 *    return a number, matching the only concrete example given.
 *
 * Open items are tracked in docs/XAZNA-INTEGRATION.md.
 */

/** Documented error catalogue (instruction, final page). */
export const XAZNA_ERROR = {
  INVOICE_NOT_FOUND: -1,
  INVOICE_ALREADY_PAID: -2,
  MERCHANT_UNAVAILABLE: -3,
  UNKNOWN: -4,
} as const;

export type XaznaErrorCode = (typeof XAZNA_ERROR)[keyof typeof XAZNA_ERROR];

/** JSON-RPC id as received; echoed back unchanged (type included). */
export type RpcId = string | number | null;

export interface RpcRequest {
  jsonrpc: string;
  method: string;
  id: RpcId;
  params?: Record<string, unknown>;
}

export interface RpcSuccess<T> {
  jsonrpc: "2.0";
  id: RpcId;
  result: T;
}

export interface RpcFailure {
  jsonrpc: "2.0";
  id: RpcId;
  result: null;
  error: { code: number; message: string };
}

export function rpcSuccess<T>(id: RpcId, result: T): RpcSuccess<T> {
  return { jsonrpc: "2.0", id, result };
}

export function rpcError(id: RpcId, code: number, message: string): RpcFailure {
  return { jsonrpc: "2.0", id, result: null, error: { code, message } };
}

/**
 * Parse an incoming request body into a well-formed JSON-RPC request.
 * Returns null when the envelope itself is unusable (no id to answer with).
 */
export function parseRpcRequest(body: unknown): RpcRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.method !== "string") return null;

  const id =
    typeof b.id === "string" || typeof b.id === "number"
      ? (b.id as RpcId)
      : null;

  const params =
    typeof b.params === "object" &&
    b.params !== null &&
    !Array.isArray(b.params)
      ? (b.params as Record<string, unknown>)
      : undefined;

  return {
    jsonrpc: typeof b.jsonrpc === "string" ? b.jsonrpc : "2.0",
    method: b.method,
    id,
    params,
  };
}

/** Read a required, non-empty string param. */
export function requireString(
  params: Record<string, unknown> | undefined,
  key: string,
): string | null {
  const v = params?.[key];
  if (typeof v !== "string") return null;
  const trimmed = v.trim();
  return trimmed.length > 0 ? trimmed : null;
}
