/**
 * Payment confirmation page — the review step before leaving for Xazna.
 *
 * Shows exactly what the supporter is about to pay (campaign, amount,
 * currency, provider) and nothing else; the actual checkout URL is minted by
 * the `createXaznaCheckout` server action when the button is pressed, so the
 * client never assembles a payment URL and no invoice exists until the
 * supporter commits.
 *
 * Reachable only while payments are enabled — otherwise the reservation flow
 * is the product and this route redirects back to the campaign.
 */

import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { CheckoutReview } from "./_components/checkout-review";

export const metadata: Metadata = {
  title: "Confirm payment",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ amount?: string; tier?: string }>;
}) {
  const { id } = await params;
  if (!PAYMENTS_ENABLED) redirect(`/supporter/projects/${id}`);

  const { amount, tier } = await searchParams;

  // Whole sums only — the documented checkout URL carries an integer amount.
  const parsed = Number(amount);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    redirect(`/supporter/projects/${id}`);
  }

  return (
    <CheckoutReview slug={id} amountUzs={parsed} rewardTierId={tier ?? null} />
  );
}
