/**
 * Updates Timeline Component
 * Renders campaign updates (newest first) on the Overview tab.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import LoadingState from "@/components/ui/loading-state";
import type { CampaignUpdate } from "../../_types/project.types";

interface UpdatesTimelineProps {
  updates: CampaignUpdate[];
  loading: boolean;
  error?: boolean;
}

function formatUpdateDate(iso: string, intlTag: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(intlTag, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function UpdatesTimeline({
  updates,
  loading,
  error,
}: UpdatesTimelineProps) {
  const t = useTranslations("founderProjectDetail.updates");
  const { intlTag } = useDateFormat();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-foreground mb-4">{t("title")}</h3>

      {loading ? (
        <LoadingState label={t("loading")} className="py-8" />
      ) : error ? (
        <p className="text-sm text-red-600">{t("loadError")}</p>
      ) : updates.length === 0 ? (
        <p className="text-sm text-muted">{t("empty")}</p>
      ) : (
        <ol className="relative border-l border-border ml-2 space-y-6">
          {updates.map((update) => (
            <li key={update.id} className="pl-6 relative">
              <span
                aria-hidden="true"
                className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-[var(--accent)]"
              />
              <div className="text-xs text-muted mb-1">
                {formatUpdateDate(update.createdAt, intlTag)}
              </div>
              <h4 className="text-base font-semibold text-foreground mb-1">
                {update.title}
              </h4>
              <p className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
                {update.body}
              </p>
            </li>
          ))}
        </ol>
      )}
    </motion.div>
  );
}
