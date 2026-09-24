"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
export function PaymentHistorySection() {
  const t = useTranslations("supporterPayments");
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-xl font-semibold">Xazna</h2>
      <p className="text-sm text-muted">{t("checkout.recipient")}</p>
      <p className="text-sm text-muted">{t("manualRefund")}</p>
      <Link
        className="inline-block text-accent underline"
        href="/supporter/history"
      >
        {t("actions.history")}
      </Link>
    </section>
  );
}
