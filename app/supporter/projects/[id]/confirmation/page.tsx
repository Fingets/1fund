/**
 * Pledge Confirmation Page
 *
 * Shown after a successful (mock) pledge: thank-you, matched reward tier and
 * estimated delivery, transaction id, the all-or-nothing reminder, and share
 * tools. Reached via /supporter/projects/[id]/confirmation?amount=...&txn=...
 */

"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import founderProjectsData from "@/mock/founderProjects.json";
import { formatCurrency } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { ShareMenu } from "@/components/ui/share-menu";
import { useProjectData } from "../../_hooks/use-projects-data";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

/** Highest reward tier whose pledge amount is covered by the given amount */
function findMatchedTier(projectId: string, amount: number): RewardTier | null {
  const project = (
    founderProjectsData as { id: string; rewardTiers?: RewardTier[] }[]
  ).find((p) => p.id === projectId);
  if (!project?.rewardTiers?.length || !Number.isFinite(amount)) return null;
  const eligible = project.rewardTiers
    .filter((tier) => tier.amountUZS <= amount)
    .sort((a, b) => b.amountUZS - a.amountUZS);
  return eligible[0] ?? null;
}

function formatDelivery(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function ConfirmationContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const projectId = params?.id as string;
  const project = useProjectData(projectId);

  const amount = Number(searchParams.get("amount"));
  const txnId = searchParams.get("txn") ?? "—";
  const matchedTier = findMatchedTier(projectId, amount);

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          Campaign Not Found
        </h2>
        <Link href="/supporter/projects" className="text-accent hover:underline">
          ← Back to Browse
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-border bg-[var(--surface)] p-8 shadow-sm text-center space-y-6"
      >
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200">
          <CheckCircle2 size={32} className="text-emerald-600" />
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Thank you for backing {project.name}!
          </h1>
          <p className="text-sm text-muted">
            Your pledge of{" "}
            <span className="font-semibold text-foreground">
              {Number.isFinite(amount) && amount > 0
                ? formatCurrency(amount)
                : "—"}
            </span>{" "}
            has been received.
          </p>
        </div>

        {/* Matched reward tier */}
        {matchedTier && (
          <div className="rounded-xl border border-border bg-background/50 p-4 text-left space-y-1">
            <div className="text-xs text-muted uppercase tracking-wide">
              Your reward
            </div>
            <div className="font-semibold text-foreground">
              {matchedTier.name}
            </div>
            <p className="text-sm text-muted">{matchedTier.description}</p>
            <p className="text-xs text-muted">
              Estimated delivery:{" "}
              <span className="font-medium text-foreground">
                {formatDelivery(matchedTier.estimatedDelivery)}
              </span>
            </p>
          </div>
        )}

        {/* Transaction */}
        <div className="text-xs text-muted">
          Transaction ID: <span className="font-mono">{txnId}</span>
        </div>

        {/* All-or-nothing reminder */}
        <div className="space-y-2">
          <AllOrNothingBadge />
          <p className="text-xs text-muted leading-relaxed max-w-md mx-auto">
            Your money is held securely until the campaign ends. If{" "}
            {project.name} doesn&apos;t reach its goal by the deadline, you
            get a 100% refund to your original payment method — automatically.
          </p>
        </div>

        {/* Share + navigation */}
        <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
          <ShareMenu
            path={`/supporter/projects/${project.id}`}
            title={`I just backed ${project.name} on 1Fund — join me!`}
          />
          <Link
            href={`/supporter/projects/${project.id}`}
            className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors text-sm"
          >
            Back to Campaign
          </Link>
          <Link
            href="/supporter/projects"
            className="px-4 py-2 rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity text-sm"
          >
            Browse More Campaigns
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

// useSearchParams requires a Suspense boundary for static rendering
export default function PledgeConfirmationPage() {
  return (
    <Suspense>
      <ConfirmationContent />
    </Suspense>
  );
}
