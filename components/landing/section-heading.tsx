import type { ReactNode } from "react";

/**
 * Label on the left, heading pushed to the right edge and right-aligned on
 * tablets/desktops; natural top-to-bottom, left-aligned order on narrow phones.
 */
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
    <div className="landing-section-heading mb-8 flex min-w-0 flex-col gap-4 sm:mb-12 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 lg:gap-12">
      {/* items-baseline + a self-centred dot: the text, not the empty dot,
          supplies this row's baseline, so it lines up with the heading.
          sm:shrink-0 keeps the label on one line; the heading gives way. */}
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 text-sm font-semibold text-foreground sm:max-w-[40%] sm:shrink-0 sm:text-base">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 self-center rounded-full bg-foreground"
        />
        <span className="min-w-0 break-words">{label}</span>
        {badge}
      </div>
      <h2 className="min-w-0 break-words text-2xl font-bold leading-tight text-foreground sm:max-w-2xl sm:text-right sm:text-3xl lg:max-w-3xl lg:text-4xl">
        {heading}
      </h2>
    </div>
  );
}
