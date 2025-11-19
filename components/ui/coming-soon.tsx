"use client";

type Props = {
  title?: string;
  description?: string;
};

export default function ComingSoon({
  title = "Coming Soon",
  description = "This page is under construction. Check back later.",
}: Props) {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="text-center">
        <div className="text-2xl font-semibold">{title}</div>
        <div className="mt-2 text-[var(--foreground)]/70">{description}</div>
      </div>
    </div>
  );
}
