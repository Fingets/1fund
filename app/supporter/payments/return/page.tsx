/**
 * Xazna return page — where the supporter lands after leaving the bank.
 *
 * This is the `returnURL` we hand to Xazna. It is a SERVER component on
 * purpose: the payment state is read from our own invoice row (written by the
 * Basic-auth'd `pay` callback), never from anything in the query string. The
 * only thing taken from the URL is the invoice reference, and RLS scopes that
 * read to the supporter who owns it.
 *
 * A still-payable invoice renders "being verified" rather than "failed" —
 * Xazna's callback may legitimately arrive after the browser redirect.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PAYMENTS_ENABLED } from "@/constants/features";
import { getXaznaPaymentStatus } from "@/services/xazna/invoice";
import { minorToUzs } from "@/services/xazna/amount";
import { formatCurrency } from "@/utils/format";
import { PaymentResultCard } from "../_components/payment-result-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment status",
  // Never index a page keyed by a payment reference.
  robots: { index: false, follow: false },
};

export default async function XaznaReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ invoice?: string }>;
}) {
  const t = await getTranslations("supporterPayments");

  if (!PAYMENTS_ENABLED) {
    return (
      <div className="mx-auto max-w-xl py-12 text-center">
        <h1 className="mb-4 text-2xl font-bold text-foreground">
          {t("unavailable.title")}
        </h1>
        <p className="mb-6 text-sm text-muted">{t("unavailable.body")}</p>
        <Link
          href="/supporter/projects"
          className="text-accent hover:underline"
        >
          {t("actions.browse")}
        </Link>
      </div>
    );
  }

  const { invoice } = await searchParams;
  const { state, record } = invoice
    ? await getXaznaPaymentStatus(invoice)
    : ({ state: "not_found", record: null } as const);

  const amountLabel =
    record && record.amountMinor % 100 === 0
      ? formatCurrency(minorToUzs(record.amountMinor))
      : null;

  return (
    <PaymentResultCard
      state={state}
      campaignName={record?.campaignName ?? null}
      campaignSlug={record?.campaignSlug ?? null}
      amountLabel={amountLabel}
      txnRef={record?.txnRef ?? null}
      invoice={record?.invoice ?? null}
      telegramLink={record?.telegramLink ?? null}
    />
  );
}
