/**
 * Moderation Status Banner
 *
 * Surfaces the campaign's pre-live lifecycle state to its owner directly on
 * the detail page: why a submitted campaign was sent back to draft or taken
 * down (the admin's decision message, already stored on the notification
 * campaign_status row — there is no separate reason column), an in-review
 * note while awaiting a decision, and — for a draft campaign — the resubmit
 * action that closes the previously-open "founder has no way forward" gap.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { toast } from "sonner";
import { Icon } from "@/utils/icon-mapping";
import { resubmitCampaign } from "@/services/campaign-service";
import type { Project } from "../../_types/project.types";

interface ModerationStatusBannerProps {
  project: Project;
  onResubmitted: () => void;
}

function formatDate(iso: string, intlTag: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(intlTag, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function ModerationStatusBanner({
  project,
  onResubmitted,
}: ModerationStatusBannerProps) {
  const t = useTranslations("founderProjectDetail.moderation");
  const { intlTag } = useDateFormat();
  const [resubmitting, setResubmitting] = useState(false);

  const status = project.storedStatus;
  if (status !== "draft" && status !== "cancelled" && status !== "submitted") {
    return null;
  }

  const handleResubmit = async () => {
    setResubmitting(true);
    try {
      await resubmitCampaign(project.id);
      toast.success(t("resubmitSuccess"));
      onResubmitted();
    } catch {
      toast.error(t("resubmitFailed"));
    } finally {
      setResubmitting(false);
    }
  };

  if (status === "submitted") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-[var(--surface)] p-4">
        <Icon name="clock" size={20} className="shrink-0 text-muted" />
        <p className="text-sm text-foreground">{t("inReview")}</p>
      </div>
    );
  }

  const isDraft = status === "draft";
  return (
    <div
      className={`space-y-3 rounded-2xl border p-4 ${
        isDraft ? "border-amber-300 bg-amber-50" : "border-red-300 bg-red-50"
      }`}
    >
      <div className="flex items-start gap-3">
        <Icon
          name="alert-circle"
          size={20}
          className={`mt-0.5 shrink-0 ${isDraft ? "text-amber-600" : "text-red-600"}`}
        />
        <div className="min-w-0 space-y-1">
          <p
            className={`text-sm font-semibold ${isDraft ? "text-amber-900" : "text-red-900"}`}
          >
            {isDraft ? t("needsChangesTitle") : t("takenDownTitle")}
          </p>
          {project.moderationFeedback ? (
            <>
              <p
                className={`text-sm ${isDraft ? "text-amber-800" : "text-red-800"}`}
              >
                {project.moderationFeedback.message}
              </p>
              <p
                className={`text-xs ${isDraft ? "text-amber-700" : "text-red-700"}`}
              >
                {t("decidedOn", {
                  date: formatDate(
                    project.moderationFeedback.createdAt,
                    intlTag,
                  ),
                })}
              </p>
            </>
          ) : (
            <p
              className={`text-sm ${isDraft ? "text-amber-800" : "text-red-800"}`}
            >
              {isDraft ? t("needsChangesFallback") : t("takenDownFallback")}
            </p>
          )}
        </div>
      </div>
      {isDraft && (
        <button
          type="button"
          onClick={() => void handleResubmit()}
          disabled={resubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-[var(--background)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {resubmitting ? (
            <Icon name="loader" size={16} className="animate-spin" />
          ) : (
            <Icon name="check" size={16} />
          )}
          {resubmitting ? t("resubmitting") : t("resubmitButton")}
        </button>
      )}
    </div>
  );
}
