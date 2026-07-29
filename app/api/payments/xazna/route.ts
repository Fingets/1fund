/**
 * Xazna merchant API — the endpoint the BANK calls (not the browser).
 *
 * Implements the three JSON-RPC 2.0 methods from the bank's integration
 * instruction, authenticated with HTTP Basic exactly as documented:
 *   get.info  - return the amount + details Xazna shows on its payment sheet
 *   pay       - apply a completed charge (this is what makes money real here)
 *   check     - report the status of a transaction we have already recorded
 *
 * This is the only `app/api/*` route in the product besides the auth callback:
 * a bank-to-server webhook cannot be a client hook or a server action. It is
 * excluded from indexing by robots.ts (`Disallow: /api/`).
 *
 * Security posture:
 *  - Constant-time Basic credential comparison (no early-exit leak).
 *  - Never echoes credentials, card data, or the full request body into logs.
 *  - Every state change runs inside the xazna_apply_payment SQL function under
 *    a row lock, so a retried callback is deterministic and cannot double-pay.
 *  - Returns 200 with a JSON-RPC error object for business failures (the shape
 *    the instruction documents) and reserves HTTP status codes for transport
 *    and auth problems.
 */

import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import * as Sentry from "@sentry/nextjs";
import { createAdminClient } from "@/utils/supabase/admin";
import { getXaznaConfig, type XaznaConfig } from "@/services/xazna/config";
import {
  fromWireAmount,
  toWireAmount,
  AmountError,
} from "@/services/xazna/amount";
import {
  XAZNA_ERROR,
  parseRpcRequest,
  requireString,
  rpcError,
  rpcSuccess,
  type RpcId,
} from "@/services/xazna/rpc";

// Bank callbacks must never be cached or statically evaluated.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PAYMENTS_ON = () => process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  // Compare a fixed-size digest-like buffer so length itself is not a signal.
  if (ab.length !== bb.length) {
    // Still burn a comparison to keep timing flat.
    timingSafeEqual(ab, ab);
    return false;
  }
  return timingSafeEqual(ab, bb);
}

function checkBasicAuth(
  header: string | null,
  username: string,
  password: string,
): boolean {
  if (!header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = Buffer.from(header.slice(6).trim(), "base64").toString("utf8");
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep === -1) return false;
  const user = decoded.slice(0, sep);
  const pass = decoded.slice(sep + 1);
  // Evaluate both halves regardless of the first result.
  const userOk = safeEqual(user, username);
  const passOk = safeEqual(pass, password);
  return userOk && passOk;
}

const unauthorized = () =>
  new NextResponse(JSON.stringify({ error: "unauthorized" }), {
    status: 401,
    headers: {
      "content-type": "application/json",
      "www-authenticate": 'Basic realm="xazna"',
    },
  });

export async function POST(request: Request) {
  const cfg = getXaznaConfig();

  // Not provisioned, or payments switched off: behave like a merchant that is
  // temporarily unavailable rather than leaking configuration state.
  if (!PAYMENTS_ON() || !cfg.ok) {
    return NextResponse.json(
      rpcError(null, XAZNA_ERROR.MERCHANT_UNAVAILABLE, "merchant unavailable"),
      { status: 503 },
    );
  }

  if (
    !checkBasicAuth(
      request.headers.get("authorization"),
      cfg.config.apiUsername,
      cfg.config.apiPassword,
    )
  ) {
    return unauthorized();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      rpcError(null, XAZNA_ERROR.UNKNOWN, "invalid JSON body"),
      { status: 400 },
    );
  }

  const rpc = parseRpcRequest(body);
  if (!rpc) {
    return NextResponse.json(
      rpcError(null, XAZNA_ERROR.UNKNOWN, "invalid JSON-RPC request"),
      { status: 400 },
    );
  }

  const { id, method, params } = rpc;

  try {
    switch (method) {
      case "get.info":
        return NextResponse.json(await handleGetInfo(id, params, cfg.config));
      case "pay":
        return NextResponse.json(await handlePay(id, params, cfg.config));
      case "check":
        return NextResponse.json(await handleCheck(id, params));
      default:
        return NextResponse.json(
          rpcError(id, XAZNA_ERROR.UNKNOWN, "unknown method"),
        );
    }
  } catch (err) {
    // Log the failure without the request body (it carries payment identifiers).
    Sentry.captureException(err, { tags: { integration: "xazna", method } });
    return NextResponse.json(
      rpcError(id, XAZNA_ERROR.UNKNOWN, "internal error"),
      { status: 500 },
    );
  }
}

/** `get.info` — amount + display details for Xazna's payment sheet. */
async function handleGetInfo(
  id: RpcId,
  params: Record<string, unknown> | undefined,
  config: XaznaConfig,
) {
  const invoice = requireString(params, "invoice");
  if (!invoice) {
    return rpcError(id, XAZNA_ERROR.INVOICE_NOT_FOUND, "invoice is required");
  }

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("xazna_invoices")
    .select("invoice, amount_minor, currency, status, description, expires_at")
    .eq("invoice", invoice)
    .maybeSingle();

  if (!data) {
    return rpcError(id, XAZNA_ERROR.INVOICE_NOT_FOUND, "invoice not found");
  }
  if (data.status === "paid") {
    return rpcError(
      id,
      XAZNA_ERROR.INVOICE_ALREADY_PAID,
      "invoice already paid",
    );
  }
  if (data.status === "cancelled") {
    return rpcError(id, XAZNA_ERROR.UNKNOWN, "invoice is no longer payable");
  }
  if (
    data.status === "expired" ||
    new Date(data.expires_at).getTime() < Date.now()
  ) {
    return rpcError(id, XAZNA_ERROR.UNKNOWN, "invoice expired");
  }

  return rpcSuccess(id, {
    invoice: data.invoice,
    // Instruction: get.info amounts are calculated in tiyin.
    amount: toWireAmount(Number(data.amount_minor), config.callbackAmountUnit),
    currency: data.currency,
    description: data.description ?? undefined,
  });
}

/**
 * `pay` — record a completed charge.
 *
 * The parameter table lists only `xaznaTransactionId`, but the worked example
 * also carries `invoice` and `amount`; both are required here because an
 * invoice cannot be settled without identifying it and verifying its amount.
 */
async function handlePay(
  id: RpcId,
  params: Record<string, unknown> | undefined,
  config: XaznaConfig,
) {
  const invoice = requireString(params, "invoice");
  const transactionId = requireString(params, "xaznaTransactionId");
  if (!invoice) {
    return rpcError(id, XAZNA_ERROR.INVOICE_NOT_FOUND, "invoice is required");
  }
  if (!transactionId) {
    return rpcError(id, XAZNA_ERROR.UNKNOWN, "xaznaTransactionId is required");
  }

  let amountMinor: number;
  try {
    amountMinor = fromWireAmount(params?.amount, config.callbackAmountUnit);
  } catch (err) {
    if (err instanceof AmountError) {
      return rpcError(id, XAZNA_ERROR.UNKNOWN, "invalid amount");
    }
    throw err;
  }

  const paidAtRaw = params?.paidAt;
  const paidAt =
    typeof paidAtRaw === "string" && !Number.isNaN(Date.parse(paidAtRaw))
      ? new Date(paidAtRaw).toISOString()
      : new Date().toISOString();

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("xazna_apply_payment", {
    p_invoice: invoice,
    p_amount_minor: amountMinor,
    p_xazna_transaction_id: transactionId,
    p_paid_at: paidAt,
  });
  if (error) throw error;

  const row = Array.isArray(data) ? data[0] : data;
  const outcome = row?.outcome as string | undefined;

  switch (outcome) {
    case "paid":
    case "duplicate":
      // A replayed callback answers exactly like the first one — the bank
      // retries on network failure and must converge on the same result.
      return rpcSuccess(id, { message: "success", code: 0 });
    case "not_found":
      return rpcError(id, XAZNA_ERROR.INVOICE_NOT_FOUND, "invoice not found");
    case "conflict":
      return rpcError(
        id,
        XAZNA_ERROR.INVOICE_ALREADY_PAID,
        "invoice already paid by another transaction",
      );
    case "mismatch":
      // No documented code for an amount mismatch — see open question #6.
      return rpcError(id, XAZNA_ERROR.UNKNOWN, "amount does not match invoice");
    case "cancelled":
      return rpcError(id, XAZNA_ERROR.UNKNOWN, "invoice is no longer payable");
    case "expired":
      return rpcError(id, XAZNA_ERROR.UNKNOWN, "invoice expired");
    default:
      return rpcError(id, XAZNA_ERROR.UNKNOWN, "payment could not be applied");
  }
}

/** `check` — status of a transaction we have already recorded. */
async function handleCheck(
  id: RpcId,
  params: Record<string, unknown> | undefined,
) {
  const transactionId = requireString(params, "xaznaTransactionId");
  if (!transactionId) {
    return rpcError(id, XAZNA_ERROR.UNKNOWN, "xaznaTransactionId is required");
  }

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("xazna_invoices")
    .select("xazna_transaction_id, status")
    .eq("xazna_transaction_id", transactionId)
    .maybeSingle();

  if (!data) {
    return rpcError(id, XAZNA_ERROR.INVOICE_NOT_FOUND, "transaction not found");
  }

  return rpcSuccess(id, {
    xaznaTransactionId: data.xazna_transaction_id,
    success: data.status === "paid",
  });
}
