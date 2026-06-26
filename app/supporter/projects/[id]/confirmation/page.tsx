/**
 * Pledge Confirmation Page
 *
 * Orchestration-only page shown after a successful (mock) pledge.
 * Reached via /supporter/projects/[id]/confirmation?amount=...&txn=...
 *
 * Architecture:
 * - Data + tier matching: _hooks/use-confirmation-data.ts
 * - UI: _components/confirmation-card.tsx
 */

"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import LoadingState from "@/components/ui/loading-state";
import { ConfirmationCard } from "./_components";
import { useConfirmationData } from "./_hooks/use-confirmation-data";

function ConfirmationContent() {
  const t = useTranslations("supporterProjectDetail.confirmation.notFound");
  const { project, amount, txnId, matchedTier, paymentMethod, loading } =
    useConfirmationData();

  if (loading) {
    return <LoadingState />;
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          {t("title")}
        </h2>
        <Link
          href="/supporter/projects"
          className="text-accent hover:underline"
        >
          {t("backToBrowse")}
        </Link>
      </div>
    );
  }

  return (
    <ConfirmationCard
      project={project}
      amount={amount}
      txnId={txnId}
      matchedTier={matchedTier}
      paymentMethod={paymentMethod}
    />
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
