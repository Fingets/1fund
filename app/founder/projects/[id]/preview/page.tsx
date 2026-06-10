/**
 * Campaign Preview Page
 * Opens from the founder project detail header in a new tab and renders the
 * supporter-facing project view (reusing the supporter detail page component)
 * without any dashboard shell, under a "preview mode" banner.
 */

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Eye } from "lucide-react";
import SupporterProjectView from "@/app/supporter/projects/[id]/page";

export default function CampaignPreviewPage() {
  const params = useParams();
  const projectId = params?.id as string;

  return (
    <div className="min-h-screen bg-background">
      {/* Preview banner */}
      <div className="sticky top-0 z-50 bg-[var(--foreground)] text-[var(--background)]">
        <div className="max-w-[80rem] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Eye size={16} aria-hidden="true" />
            <span>
              Preview — this is how supporters see your campaign. Pledges made
              here are mock interactions.
            </span>
          </div>
          <Link
            href={`/founder/projects/${projectId}`}
            className="text-sm underline underline-offset-2 hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            Back to dashboard
          </Link>
        </div>
      </div>

      {/* Supporter-facing view */}
      <main className="max-w-[80rem] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SupporterProjectView />
      </main>
    </div>
  );
}
