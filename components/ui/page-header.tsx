"use client";

import Link from "next/link";

type Props = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
  right?: React.ReactNode;
};

export default function PageHeader({
  title,
  subtitle,
  actionLabel,
  actionHref,
  right,
}: Props) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xl font-semibold">{title}</div>
          {subtitle ? (
            <div className="mt-1 text-sm text-[var(--foreground)]/70">
              {subtitle}
            </div>
          ) : null}
        </div>
        {right ? (
          <div>{right}</div>
        ) : actionLabel && actionHref ? (
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-contrast)]"
          >
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
