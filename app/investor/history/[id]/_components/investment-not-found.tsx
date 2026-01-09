/**
 * Investment Not Found Component
 * Shown when transaction ID doesn't exist
 */

"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/utils/icon-mapping";

export function InvestmentNotFound() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6 text-center">
      <Icon name="alert-circle" size={64} className="text-[var(--muted)]" />
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-[var(--foreground)]">
          Investment Not Found
        </h2>
        <p className="text-[var(--muted)]">
          The investment you're looking for doesn't exist or has been removed.
        </p>
      </div>
      <button
        onClick={() => router.push("/investor/history")}
        className="inline-flex items-center gap-2 border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
      >
        <Icon name="left-arrow" size={20} />
        <span>Back to Investment History</span>
      </button>
    </div>
  );
}

