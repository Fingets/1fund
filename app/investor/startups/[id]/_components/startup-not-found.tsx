/**
 * Startup Not Found Component
 * Displayed when startup is not found
 */

"use client";

import Link from "next/link";

export function StartupNotFound() {
  return (
    <div className="text-center py-12">
      <h2 className="text-2xl font-bold text-[var(--foreground)] mb-4">
        Startup Not Found
      </h2>
      <Link
        href="/investor/history"
        className="text-[var(--accent)] hover:underline"
      >
        ← Back to Investment History
      </Link>
    </div>
  );
}
