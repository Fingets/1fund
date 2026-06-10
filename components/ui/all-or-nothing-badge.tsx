/**
 * All-or-Nothing Badge
 * Reusable trust badge reminding supporters that pledges are fully refunded
 * if a campaign does not reach its funding goal.
 */

import { Check } from "lucide-react";
import { cn } from "@/utils/class-names";

interface AllOrNothingBadgeProps {
  className?: string;
}

export function AllOrNothingBadge({ className }: AllOrNothingBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700",
        className,
      )}
    >
      <Check size={12} strokeWidth={3} aria-hidden="true" className="flex-shrink-0" />
      Safe pledge: 100% refund if goal not reached
    </span>
  );
}
