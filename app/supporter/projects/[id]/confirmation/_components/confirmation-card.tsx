/**
 * Pledge Confirmation Card Component
 * Thank-you card: amount, matched reward tier (or a fallback note when no
 * tier matches), transaction id, all-or-nothing reminder, and share tools.
 */

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { formatCurrency, formatDelivery } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { ShareMenu } from "@/components/ui/share-menu";
import type { Project } from "../../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

interface ConfirmationCardProps {
  project: Project;
  amount: number;
  txnId: string;
  matchedTier: RewardTier | null;
}

export function ConfirmationCard({
  project,
  amount,
  txnId,
  matchedTier,
}: ConfirmationCardProps) {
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

        {/* Matched reward tier (or fallback when nothing matches) */}
        {matchedTier ? (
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
        ) : (
          <div className="rounded-xl border border-border bg-background/50 p-4 text-left space-y-1">
            <div className="text-xs text-muted uppercase tracking-wide">
              Your reward
            </div>
            <p className="text-sm text-muted">
              Your pledge isn&apos;t matched to a specific reward tier yet —
              the creator will confirm reward details after the campaign
              reaches its goal.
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
