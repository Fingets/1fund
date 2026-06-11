/**
 * All-or-Nothing Badge
 * Reusable trust badge reminding supporters that pledges are fully refunded
 * if a campaign does not reach its funding goal.
 *
 * Variants: "pill" for wide contexts where the copy fits on one line;
 * "panel" for narrow containers (compact cards) where the copy wraps —
 * a flat full-width box with a top-aligned icon instead of a tall pill.
 */

"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";

interface AllOrNothingBadgeProps {
  className?: string;
  variant?: "pill" | "panel";
}

export function AllOrNothingBadge({
  className,
  variant = "pill",
}: AllOrNothingBadgeProps) {
  const t = useTranslations("shared.allOrNothingBadge");
  return (
    <span
      className={cn(
        "border border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-700",
        variant === "pill" &&
          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1",
        variant === "panel" &&
          "flex items-start gap-1.5 rounded-lg px-2.5 py-1.5",
        className,
      )}
    >
      <Check
        size={12}
        strokeWidth={3}
        aria-hidden="true"
        className={cn("flex-shrink-0", variant === "panel" && "mt-0.5")}
      />
      {t("label")}
    </span>
  );
}
