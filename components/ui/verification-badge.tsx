/**
 * Identity verification badge
 * Trust badge shown for a campaign creator who has passed identity
 * verification. Mirrors AllOrNothingBadge's shape but uses a distinct sky/blue
 * palette so the two trust signals read as separate ("identity verified" vs
 * "money safe"). Render only when the creator is actually verified.
 *
 * Variants: "pill" for wide contexts (copy fits one line); "panel" for narrow
 * containers where the copy wraps (a flat full-width box, icon top-aligned).
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";

interface VerificationBadgeProps {
  className?: string;
  variant?: "pill" | "panel";
}

export function VerificationBadge({
  className,
  variant = "pill",
}: VerificationBadgeProps) {
  const t = useTranslations("shared.verificationBadge");
  if (!IDENTITY_VERIFICATION_ENABLED) return null;
  return (
    <span
      title={t("scope")}
      className={cn(
        "border border-sky-200 bg-sky-50 text-xs font-medium text-sky-700",
        variant === "pill" &&
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1",
        variant === "panel" &&
          "flex items-start gap-1.5 rounded-lg px-2.5 py-1.5",
        className,
      )}
    >
      <ShieldCheck
        size={12}
        strokeWidth={3}
        aria-hidden="true"
        className={cn("flex-shrink-0", variant === "panel" && "mt-0.5")}
      />
      {t("label")}
    </span>
  );
}
