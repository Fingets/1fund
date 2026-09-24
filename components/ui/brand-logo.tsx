import Link from "next/link";
import { cn } from "@/utils/class-names";

export function BrandLogo({
  href = "/",
  compact = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="1Fund"
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 rounded-control text-foreground focus-visible:outline-2 focus-visible:outline-offset-4",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-foreground text-xl font-semibold text-surface"
      >
        1
      </span>
      {!compact && (
        <span
          aria-hidden="true"
          className="text-xl font-semibold tracking-tight"
        >
          Fund
        </span>
      )}
    </Link>
  );
}
