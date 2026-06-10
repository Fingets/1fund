/**
 * Initial Avatar Component
 * Circle avatar showing the first letter of a name — used wherever a person
 * has no real photo (no stock/AI placeholder faces).
 */

import { cn } from "@/utils/class-names";

interface InitialAvatarProps {
  name: string;
  /** Size and font classes from the call site, e.g. "w-24 h-24 text-4xl" */
  className?: string;
}

export function InitialAvatar({ name, className }: InitialAvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-full border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center flex-shrink-0",
        className
      )}
    >
      <span className="font-semibold text-[var(--accent)]">{initial}</span>
    </div>
  );
}
