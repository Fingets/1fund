"use client";

import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("shared.notFound");
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="text-center">
        <div className="text-2xl font-semibold">{t("title")}</div>
        <div className="mt-2 text-foreground/70">{t("description")}</div>
      </div>
    </div>
  );
}
