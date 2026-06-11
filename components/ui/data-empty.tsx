"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";

type Props = {
  title?: string;
  description?: string;
  icon?: string;
};

export default function DataEmpty({
  title,
  description,
  icon = "empty",
}: Props) {
  const t = useTranslations("shared.dataEmpty");
  return (
    <div className="rounded-2xl border border-border bg-[var(--surface)] p-12 text-center">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/10">
          <Icon name={icon} size={32} />
        </div>
        <div className="text-2xl font-semibold">{title ?? t("title")}</div>
        <div className="text-foreground/70 text-sm">
          {description ?? t("description")}
        </div>
      </div>
    </div>
  );
}
