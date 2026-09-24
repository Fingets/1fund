/**
 * Xazna invoice lifecycle — SERVER ONLY.
 *
 * `createXaznaInvoice` persists the invoice first and only then hands back a
 * checkout URL, so a URL can never point at an invoice Xazna's `get.info`
 * would fail to resolve.
 *
 * `getXaznaPaymentStatus` reads OUR OWN invoice row. The bank's instruction
 * documents no merchant -> Xazna status endpoint (`check` is a method Xazna
 * calls on US), so our record — written by the Basic-auth'd `pay` callback —
 * is the authoritative server-side status. Nothing in the redirect back from
 * Xazna is trusted.
 */

import { createClient } from "@/utils/backend/server";
import { getXaznaConfig, type XaznaConfig } from "./config";
import { assertValidMinor, toWireAmount } from "./amount";

if (typeof window !== "undefined") {
  throw new Error("services/xazna/invoice is server-only");
}

export type XaznaInvoiceStatus = "created" | "paid" | "cancelled" | "expired";

/** What the return page renders. Derived server-side, never from the URL. */
export type XaznaPaymentState =
  | "paid"
  | "pending"
  | "not_completed"
  | "expired"
  | "not_found";

export interface XaznaInvoiceRecord {
  invoice: string;
  status: XaznaInvoiceStatus;
  amountMinor: number;
  currency: string;
  campaignId: string;
  campaignName: string | null;
  campaignSlug: string | null;
  paidAt: string | null;
  expiresAt: string;
  txnRef: string | null;
  telegramLink: string | null;
}

export class XaznaUnavailableError extends Error {
  readonly missing: string[];
  readonly invalid: string[];
  constructor(missing: string[], invalid: string[]) {
    super("Xazna payments are not configured for this deployment");
    this.name = "XaznaUnavailableError";
    this.missing = missing;
    this.invalid = invalid;
  }
}

/**
 * Build the documented universal checkout URL.
 *
 * Uses URL/URLSearchParams so every value is encoded exactly once; no string
 * concatenation. Only the four documented parameters are sent. `returnURL` is
 * always derived from our own canonical origin — a caller-supplied return
 * target is never accepted, which closes the open-redirect vector.
 *
 * NOTE: this is the bank's HTTPS universal link. Its documented behaviour is
 * to open the Xazna app on a supported device and to serve the web checkout
 * otherwise. We deliberately do not synthesise `xazna://`, Android intent, or
 * iOS App Link URLs — none are documented.
 */
export function buildXaznaCheckoutUrl(
  config: XaznaConfig,
  params: { invoice: string; amountMinor: number },
): string {
  assertValidMinor(params.amountMinor);
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(params.invoice)) {
    throw new Error("invalid invoice reference");
  }

  const returnUrl = new URL("/supporter/payments/return", config.appUrl);
  returnUrl.searchParams.set("invoice", params.invoice);

  const url = new URL(config.checkoutUrl);
  url.searchParams.set("merchantId", config.merchantId);
  url.searchParams.set(
    "amount",
    String(toWireAmount(params.amountMinor, config.checkoutAmountUnit)),
  );
  url.searchParams.set("invoice", params.invoice);
  url.searchParams.set("returnURL", returnUrl.toString());

  return url.toString();
}

/**
 * Create a payable invoice for the signed-in supporter and return its checkout
 * URL. Eligibility (active account, active campaign, not the owner, reward-tier
 * floor) is enforced inside the create_xazna_invoice RPC under the caller's own
 * auth — this function never elevates privileges.
 */
export async function createXaznaInvoice(input: {
  campaignId: string;
  amountMinor: number;
  rewardTierId?: string | null;
}): Promise<{ invoice: string; checkoutUrl: string; expiresAt: string }> {
  const cfg = getXaznaConfig();
  if (!cfg.ok) throw new XaznaUnavailableError(cfg.missing, cfg.invalid);

  assertValidMinor(input.amountMinor);

  const backend = await createClient();
  const {
    data: { user },
  } = await backend.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await backend.rpc("create_xazna_invoice", {
    p_campaign_id: input.campaignId,
    p_amount_minor: input.amountMinor,
    p_reward_tier_id: input.rewardTierId ?? undefined,
    p_ttl_minutes: cfg.config.invoiceTtlMinutes,
  });
  if (error) throw error;

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.invoice) throw new Error("Invoice creation failed");

  // Persisted above; only now is a checkout URL produced.
  const checkoutUrl = buildXaznaCheckoutUrl(cfg.config, {
    invoice: row.invoice,
    amountMinor: input.amountMinor,
  });

  return {
    invoice: row.invoice,
    checkoutUrl,
    expiresAt: row.expires_at as string,
  };
}

/**
 * Authoritative, server-side status for one of the caller's own invoices.
 * RLS scopes the read to the owning supporter, so an invoice reference alone
 * is not enough to view someone else's payment.
 */
export async function getXaznaPaymentStatus(
  invoice: string,
): Promise<{ state: XaznaPaymentState; record: XaznaInvoiceRecord | null }> {
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(invoice)) {
    return { state: "not_found", record: null };
  }

  const backend = await createClient();
  const { data, error } = await backend
    .from("xazna_invoices")
    .select(
      "invoice, status, amount_minor, currency, campaign_id, paid_at, expires_at, campaigns(name, slug), pledges(txn_ref)",
    )
    .eq("invoice", invoice)
    .maybeSingle();

  if (error) throw error;
  if (!data) return { state: "not_found", record: null };

  // Only a trusted paid invoice can request the invite. Use the same session
  // and RLS as the project page; never elevate this read to service role.
  let telegramLink: string | null = null;
  if (data.status === "paid") {
    const invite = await backend
      .from("campaign_telegram_channels")
      .select("invite_link")
      .eq("campaign_id", data.campaign_id)
      .maybeSingle();
    // An invite outage must not disguise a successful payment as a failure.
    // The paid screen offers a retry and support contact when no link is ready.
    telegramLink = invite.error ? null : (invite.data?.invite_link ?? null);
  }

  const campaign = data.campaigns as { name: string; slug: string } | null;
  const pledge = data.pledges as { txn_ref: string } | null;

  const record: XaznaInvoiceRecord = {
    invoice: data.invoice,
    status: data.status as XaznaInvoiceStatus,
    amountMinor: Number(data.amount_minor),
    currency: data.currency,
    campaignId: data.campaign_id,
    campaignName: campaign?.name ?? null,
    campaignSlug: campaign?.slug ?? null,
    paidAt: data.paid_at,
    expiresAt: data.expires_at,
    txnRef: pledge?.txn_ref ?? null,
    telegramLink,
  };

  return { state: deriveState(record), record };
}

/**
 * Map the stored invoice onto the four states the supporter is shown.
 * A still-payable invoice reads as "pending" rather than "failed": Xazna's
 * `pay` callback can legitimately land after the browser redirect, so we must
 * never tell a supporter their payment failed while it may still settle.
 */
export function deriveState(record: {
  status: XaznaInvoiceStatus;
  expiresAt: string;
}): XaznaPaymentState {
  if (record.status === "paid") return "paid";
  if (record.status === "cancelled") return "not_completed";
  if (record.status === "expired") return "expired";
  return new Date(record.expiresAt).getTime() < Date.now()
    ? "expired"
    : "pending";
}
