/**
 * Reservation Confirmation Page
 *
 * Orchestration-only page shown after a successful interest reservation
 * (no payment is taken). Reached via
 * /supporter/projects/[id]/confirmation?amount=...&reservation=...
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
  const {
    project,
    campaignAvailable,
    amount,
    reservationRef,
    matchedTier,
    telegramLink,
    loading,
  } = useConfirmationData();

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
      reservationRef={reservationRef}
      matchedTier={matchedTier}
      campaignAvailable={campaignAvailable}
      telegramLink={telegramLink}
    />
  );
}

// useSearchParams requires a Suspense boundary for static rendering
export default function ReservationConfirmationPage() {
  return (
    <Suspense>
      <ConfirmationContent />
    </Suspense>
  );
}
