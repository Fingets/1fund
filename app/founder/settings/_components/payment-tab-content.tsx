"use client";
import { useTranslations } from "next-intl";
import type { FC } from "react";
export const PaymentTabContent: FC<{ loading?: boolean }> = () => {
  const t = useTranslations("supporterPayments");
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-xl font-semibold">Xazna</h2>
      <p className="text-sm text-muted">{t("checkout.recipient")}</p>
      <p className="text-sm text-muted">{t("manualRefund")}</p>
    </section>
  );
};
