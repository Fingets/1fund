/**
 * Updates Section («Обновления»)
 * Creator progress updates — proof the project is alive and the creator
 * communicates. Hidden when there are none.
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { formatDate } from "@/utils/format";
import type { CampaignUpdate } from "@/app/founder/projects/_types/project.types";

interface UpdatesSectionProps {
  updates: CampaignUpdate[];
  delay?: number;
}

export function UpdatesSection({ updates, delay = 0.7 }: UpdatesSectionProps) {
  const t = useTranslations("supporterProjectDetail.updates");

  if (!updates || updates.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-foreground">
        {t("title")}
      </h2>
      <div className="space-y-4">
        {updates.map((u) => (
          <div key={u.id} className="border-l-2 border-border pl-4">
            <div className="text-xs text-muted">{formatDate(u.createdAt)}</div>
            <div className="mt-0.5 font-medium text-foreground">{u.title}</div>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted">
              {u.body}
            </p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
