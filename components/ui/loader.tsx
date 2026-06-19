"use client";

import { useTranslations } from "next-intl";

type Props = {
  /** Diameter in px. */
  size?: number;
  /** Extra classes (e.g. text color — the spinner inherits via currentColor). */
  className?: string;
  /** Accessible label; defaults to the shared "Loading" string. */
  label?: string;
};

/**
 * Minimalist ring spinner. The track is the current text color faded out and
 * the moving arc is the full current color, so it adapts to any context — a
 * black arc on light surfaces, a white arc inside a dark button — with no props.
 */
export default function Loader({ size = 24, className = "", label }: Props) {
  const t = useTranslations("shared.loader");
  return (
    <span
      role="status"
      aria-label={label ?? t("loading")}
      className={`inline-flex ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        className="animate-spin"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="2.5"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
