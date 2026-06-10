/**
 * Project Not Found Component
 * Displayed when project is not found
 */

"use client";

import Link from "next/link";

export function ProjectNotFound() {
  return (
    <div className="text-center py-12">
      <h2 className="text-2xl font-bold text-foreground mb-4">
        Project Not Found
      </h2>
      <Link href="/supporter/projects" className="text-accent hover:underline">
        ← Back to Projects
      </Link>
    </div>
  );
}
