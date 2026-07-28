/**
 * Admin announcements page — composition only.
 * Broadcast form (left) and past-broadcast history (right); all data and the
 * send RPC live in useAnnouncementsData.
 */

"use client";

import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import { BroadcastForm, BroadcastHistory } from "./_components";
import { useAnnouncementsData } from "./_hooks/use-announcements-data";

export default function AdminAnnouncementsPage() {
  const t = useTranslations("adminAnnouncements");
  const { estimates, history, loading, send } = useAnnouncementsData();

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <div className="grid gap-6 lg:grid-cols-2">
        <BroadcastForm estimates={estimates} onSend={send} />
        <BroadcastHistory rows={history} loading={loading} />
      </div>
    </div>
  );
}
