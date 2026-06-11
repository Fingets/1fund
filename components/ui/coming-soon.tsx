"use client";

import { useTranslations } from "next-intl";

type Props = {
  title?: string;
  description?: string;
};

export default function ComingSoon({ title, description }: Props) {
  const t = useTranslations("shared.comingSoon");
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="text-center">
        <div className="text-2xl font-semibold">{title ?? t("title")}</div>
        <div className="mt-2 text-foreground/70">
          {description ?? t("description")}
        </div>
      </div>
    </div>
  );
}
