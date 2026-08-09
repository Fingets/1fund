/**
 * Campaign Updates Feed Component
 * Latest updates posted by creators of campaigns the supporter backs.
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import type { CampaignUpdateFeedItem } from "../_types/dashboard.types";

const MAX_ITEMS = 5;

function formatFeedDate(iso: string, intlTag: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(intlTag, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface CampaignUpdatesFeedProps {
  feed: CampaignUpdateFeedItem[];
  delay?: number;
}

export function CampaignUpdatesFeed({
  feed,
  delay = 0.5,
}: CampaignUpdatesFeedProps) {
  const t = useTranslations("supporterDashboard.updatesFeed");
  const { intlTag } = useDateFormat();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="lg:col-span-4 rounded-3xl border border-border bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="mb-4">
        <h3 className="text-lg font-bold text-foreground mb-1">{t("title")}</h3>
        <p className="text-xs text-muted">{t("subtitle")}</p>
      </div>

      {feed.length === 0 ? (
        <p className="text-sm text-muted">{t("empty")}</p>
      ) : (
        <div className="space-y-3">
          {feed.slice(0, MAX_ITEMS).map((item) => (
            <Link
              key={item.id}
              href={`/supporter/projects/${item.projectId}`}
              className="block group"
            >
              <div className="p-4 rounded-2xl border border-border bg-background/50 hover:bg-background transition-colors">
                <div className="flex items-center justify-between gap-3 mb-1.5 flex-wrap">
                  <span className="px-2 py-0.5 text-xs font-medium rounded-full border border-border bg-[var(--surface)] text-muted">
                    {item.projectName}
                  </span>
                  <span className="text-xs text-muted">
                    {formatFeedDate(item.createdAt, intlTag)}
                  </span>
                </div>
                <div className="font-semibold text-sm text-foreground group-hover:underline">
                  {item.title}
                </div>
                <p className="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">
                  {item.body}
                </p>
              </div>
            </Link>
          ))}
          {feed.length > MAX_ITEMS && (
            <p className="text-xs text-muted text-center pt-1">
              {t("showingRecent", { count: MAX_ITEMS })}
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
