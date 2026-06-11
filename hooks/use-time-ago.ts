/**
 * Locale-aware relative time formatter.
 *
 * Client hook replacement for utils/time's formatTimeAgo — reproduces the
 * exact same thresholds, but messages come from the common.timeAgo catalog
 * (ICU plurals) so the output is translatable.
 */

"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";

export function useTimeAgo(): (timestamp: string) => string {
  const t = useTranslations("common.timeAgo");

  return useCallback(
    (timestamp: string): string => {
      const now = new Date();
      const time = new Date(timestamp);
      const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);

      if (diffInSeconds < 60) return t("justNow");
      if (diffInSeconds < 3600)
        return t("minutes", { count: Math.floor(diffInSeconds / 60) });
      if (diffInSeconds < 86400)
        return t("hours", { count: Math.floor(diffInSeconds / 3600) });

      const days = Math.floor(diffInSeconds / 86400);
      if (days < 7) return t("days", { count: days });

      const weeks = Math.floor(days / 7);
      if (weeks < 4) return t("weeks", { count: weeks });

      const months = Math.floor(days / 30);
      if (months < 12) return t("months", { count: months });

      return t("years", { count: Math.floor(days / 365) });
    },
    [t],
  );
}
