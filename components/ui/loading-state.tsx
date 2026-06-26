"use client";

import { useTranslations } from "next-intl";
import Loader from "./loader";

type Props = {
  /** Custom label; defaults to the shared "Loading…" string. */
  label?: string;
  /** Spinner diameter in px. */
  size?: number;
  /**
   * Container sizing/layout classes. Defaults to filling most of the viewport
   * height so a page-level loader sits vertically centered; pass e.g. "py-8"
   * for a tighter inline area or "flex-1" to fill a flex parent.
   */
  className?: string;
};

/**
 * Centered loading state — a ring spinner above a softly pulsing label. The
 * drop-in replacement for the bare "Loading…" text scattered across pages.
 */
export default function LoadingState({
  label,
  size = 30,
  className = "min-h-[70vh]",
}: Props) {
  const t = useTranslations("shared.loader");
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-foreground ${className}`}
    >
      <Loader size={size} />
      <span className="animate-pulse text-sm text-muted">
        {label ?? `${t("loading")}…`}
      </span>
    </div>
  );
}
