"use server";

/**
 * Server action that turns a reviewed amount into a real Xazna checkout URL.
 *
 * The client never builds the payment URL: it posts the campaign + amount, and
 * everything security-relevant (eligibility, invoice persistence, merchantId,
 * returnURL, amount unit) is decided here. The action returns the URL only
 * after the invoice row exists.
 */

import { PAYMENTS_ENABLED } from "@/constants/features";
import { uzsToMinor, AmountError } from "@/services/xazna/amount";
import {
  createXaznaInvoice,
  XaznaUnavailableError,
} from "@/services/xazna/invoice";

export type CreateCheckoutResult =
  | { ok: true; checkoutUrl: string; invoice: string }
  | { ok: false; error: "unavailable" | "invalid_amount" | "failed" };

export async function createXaznaCheckout(input: {
  campaignId: string;
  amountUzs: number;
  rewardTierId?: string | null;
}): Promise<CreateCheckoutResult> {
  if (!PAYMENTS_ENABLED) return { ok: false, error: "unavailable" };

  let amountMinor: number;
  try {
    amountMinor = uzsToMinor(input.amountUzs);
  } catch (err) {
    if (err instanceof AmountError)
      return { ok: false, error: "invalid_amount" };
    throw err;
  }

  try {
    const { checkoutUrl, invoice } = await createXaznaInvoice({
      campaignId: input.campaignId,
      amountMinor,
      rewardTierId: input.rewardTierId ?? null,
    });
    return { ok: true, checkoutUrl, invoice };
  } catch (err) {
    if (err instanceof XaznaUnavailableError) {
      return { ok: false, error: "unavailable" };
    }
    // Eligibility failures from the RPC (suspended, campaign closed, owner,
    // tier floor) surface as a generic failure — the UI must not leak which.
    return { ok: false, error: "failed" };
  }
}
