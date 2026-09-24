import type { ReactNode } from "react";

/** One row on tablets/desktops; natural reading order on narrow phones. */
export function SectionHeading({
  label,
  heading,
  badge,
}: {
  label: string;
  heading: string;
  badge?: ReactNode;
}) {
  return (
    <div className="landing-section-heading mb-8 grid min-w-0 gap-4 sm:mb-12 sm:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] sm:items-baseline sm:gap-8 lg:gap-12">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-foreground sm:text-base">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-foreground"
        />
        <span className="min-w-0 break-words">{label}</span>
        {badge}
      </div>
      <h2 className="min-w-0 break-words text-2xl font-bold leading-tight text-foreground sm:text-3xl lg:text-4xl">
        {heading}
      </h2>
    </div>
  );
}
