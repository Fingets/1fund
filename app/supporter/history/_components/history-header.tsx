/**
 * Support History page header component
 * Includes title, description, and export button
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

interface HistoryHeaderProps {
  title?: string;
  description?: string;
  onExport: () => void;
}

export function HistoryHeader({
  title,
  description,
  onExport,
}: HistoryHeaderProps) {
  const t = useTranslations("supporterRewards.history.header");

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
          {title ?? t("title")}
        </h1>
        <p className="text-muted">{description ?? t("description")}</p>
      </div>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onExport}
        className="flex items-center gap-2 border border-[var(--foreground)] bg-transparent text-foreground px-4 py-2 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
      >
        <Icon name="products" size={16} />
        {t("exportCsv")}
      </motion.button>
    </div>
  );
}
