/**
 * Updates Moderation List Component
 * The campaign's posted updates, newest first, each with a reason-gated
 * delete (admin_delete_campaign_update snapshots the content into the audit
 * log before removal).
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { formatDate } from "@/utils/format";
import { ReasonModal } from "./reason-modal";
import type { AdminCampaignUpdate } from "../../_types/admin-campaigns.types";

type Props = {
  updates: AdminCampaignUpdate[];
  /** Should delete the update and refetch; rejects (throws) on failure. */
  onDelete: (updateId: string, reason: string) => Promise<void>;
};

export function UpdatesModerationList({ updates, onDelete }: Props) {
  const t = useTranslations("adminCampaigns");
  const [target, setTarget] = useState<AdminCampaignUpdate | null>(null);
  const [working, setWorking] = useState(false);

  const handleDelete = async (reason: string) => {
    if (!target) return;
    setWorking(true);
    try {
      await onDelete(target.id, reason);
      toast.success(t("toasts.updateDeleted"));
      setTarget(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setWorking(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-sm font-semibold text-foreground">
        {t("detail.updates")}
      </h2>
      {updates.length === 0 ? (
        <p className="text-sm text-muted">{t("detail.updatesEmpty")}</p>
      ) : (
        <ul className="space-y-3">
          {updates.map((update) => (
            <li key={update.id} className="rounded-xl border border-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-medium text-foreground">
                    {update.title}
                  </div>
                  <div className="text-xs text-muted">
                    {formatDate(update.createdAt)}
                  </div>
                </div>
                <button
                  onClick={() => setTarget(update)}
                  className="shrink-0 text-sm font-medium text-red-600 hover:underline"
                >
                  {t("actions.deleteUpdate")}
                </button>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-foreground/80">
                {update.body}
              </p>
            </li>
          ))}
        </ul>
      )}
      {target && (
        <ReasonModal
          open
          title={t("reasonDeleteUpdate.title")}
          label={t("reasonDeleteUpdate.label")}
          placeholder={t("reasonDeleteUpdate.placeholder")}
          validationMessage={t("reasonDeleteUpdate.validation")}
          confirmText={t("reasonDeleteUpdate.confirm")}
          cancelText={t("reasonDeleteUpdate.cancel")}
          loading={working}
          onConfirm={handleDelete}
          onCancel={() => setTarget(null)}
        />
      )}
    </section>
  );
}
