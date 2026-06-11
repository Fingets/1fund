"use client";

import { useTranslations } from "next-intl";

type Props = {
  size?: number;
};

export default function Loader({ size = 24 }: Props) {
  const t = useTranslations("shared.loader");
  const s = `${size}px`;
  return (
    <div
      className="inline-block animate-spin rounded-full border-2 border-border border-t-[var(--foreground)]"
      style={{ width: s, height: s }}
      aria-label={t("loading")}
    />
  );
}
