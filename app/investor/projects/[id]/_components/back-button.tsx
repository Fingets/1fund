/**
 * Back Button Component
 * Navigation button to return to projects list
 */

"use client";

import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";

export function BackButton() {
  return (
    <Link
      href="/investor/projects"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--foreground)] hover:border-[var(--accent)] transition-colors"
    >
      <Icon name="left-arrow" size={12} />
      Back to Projects
    </Link>
  );
}
