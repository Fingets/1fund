"use client";

import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { PAYMENTS_ENABLED } from "@/constants/features";
import PageHeader from "@/components/ui/page-header";
import { useAdminPayoutsData } from "./_hooks/use-admin-payouts-data";
import { PayoutsTable, SettleQueueTable } from "./_components";

export default function AdminPayoutsPage() {
  // Money movement is disabled for the no-payment launch. This page hosts
  // the ONLY admin_settle_campaign / admin_advance_payout call paths, and
  // its settle queue derives from past-deadline campaigns (not money
  // tables), so without this guard it would offer live Settle buttons
  // against zero pledges — hard-404 instead.
  if (!PAYMENTS_ENABLED) {
    notFound();
  }

  const t = useTranslations("adminPayouts");
  const { queue, payouts, settle, advance } = useAdminPayoutsData();

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-foreground">
          {t("queue.title")}
        </h2>
        <SettleQueueTable rows={queue} onSettle={settle} />
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-foreground">
          {t("pipeline.title")}
        </h2>
        <PayoutsTable rows={payouts} onAdvance={advance} />
      </section>
    </div>
  );
}
