/**
 * Hook for the reserve-interest flow (production no-payment path).
 * Manages the intended amount, status, and the real reservation write; on
 * success the supporter is taken to the confirmation page with the
 * server-generated reservation_ref. No money is collected. Closing the modal
 * mid-processing abandons the pending redirect, and ended campaigns cannot
 * open the flow at all.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import posthog from "posthog-js";
import type { Project, PledgeStatus } from "../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";
import type { MyReservation } from "./use-my-reservation";
import { parsePledgeAmount } from "../_utils/parse-pledge-amount";
import { createReservation } from "@/services/reservation-service";
import { sendReservationConfirmationEmail } from "@/app/_actions/send-emails";
import { PAYMENTS_ENABLED } from "@/constants/features";

/**
 * Hook to manage pledge state and logic.
 *
 * When the supporter already holds an active reservation (`myReservation`),
 * the flow is an UPDATE: the modal opens prefilled with the current
 * amount/tier and the copy says so. The database side is unchanged — the
 * create_reservation RPC has always upserted in place (ADR-016).
 */
export function usePledge(
  project: Project,
  myReservation?: MyReservation | null,
) {
  const router = useRouter();
  const t = useTranslations("supporterProjectDetail.pledgeModal");
  // Captured once on mount so render stays pure (react-hooks/purity)
  const [now] = useState(() => Date.now());
  const [pledgeAmount, setPledgeAmount] = useState<string>("");
  const [showPledgeModal, setShowPledgeModal] = useState(false);
  const [pledgeStatus, setPledgeStatus] = useState<PledgeStatus>(null);
  // The tier picked via «Выбрать» (null = generic "Support" → server auto-match)
  const [selectedTier, setSelectedTier] = useState<RewardTier | null>(null);
  // How the supporter chooses to pay (presentational until real rails land — E3)
  // Set when the modal closes or the page unmounts — guards against navigating
  // (or touching state) after an in-flight pledge resolves.
  const abortedRef = useRef(false);

  const campaignEnded = project.campaignEndDate
    ? new Date(project.campaignEndDate).getTime() < now
    : false;

  // A chosen tier raises the floor to its own price; otherwise the lowest tier.
  const minimumPledge =
    selectedTier?.amountUZS ?? project.minimumContribution ?? 0;
  const parsedAmount = parsePledgeAmount(pledgeAmount);
  const isPledgeDisabled =
    parsedAmount === null || parsedAmount < minimumPledge;

  // Never navigate after the page is gone
  useEffect(() => {
    return () => {
      abortedRef.current = true;
    };
  }, []);

  /**
   * Generic "Support this campaign" — no tier; server auto-matches by amount.
   * With an existing reservation this becomes "update": prefill the current
   * amount and reselect the reserved tier (if it still exists).
   */
  const handlePledge = () => {
    if (campaignEnded) return;
    abortedRef.current = false;
    if (myReservation && !PAYMENTS_ENABLED) {
      const reservedTier =
        project.rewardTiers?.find((t) => t.id === myReservation.tierId) ?? null;
      setSelectedTier(reservedTier);
      setPledgeAmount(String(myReservation.amount));
    } else {
      setSelectedTier(null);
      setPledgeAmount("");
    }
    setShowPledgeModal(true);
    setPledgeStatus(null);
  };

  /** «Выбрать» on a specific tier — prefill its amount and claim that tier. */
  const handleSelectTier = (tier: RewardTier) => {
    if (campaignEnded) return;
    abortedRef.current = false;
    setSelectedTier(tier);
    setPledgeAmount(String(tier.amountUZS));
    setShowPledgeModal(true);
    setPledgeStatus(null);
  };

  /** All modal close paths (X, Escape, overlay, Cancel) go through here */
  const handleModalOpenChange = (open: boolean) => {
    if (!open) {
      // Closing mid-processing abandons the pending pledge redirect
      abortedRef.current = true;
      setPledgeStatus(null);
      setSelectedTier(null);
    }
    setShowPledgeModal(open);
  };

  const handleConfirmPledge = async () => {
    if (pledgeStatus === "processing") return;

    if (pledgeStatus === null) {
      // First step: validate and move to review
      if (isPledgeDisabled) return;
      setPledgeStatus("pending");
      return;
    }

    if (parsedAmount === null) return;

    // Payments live: hand off to the Xazna review page instead of reserving.
    // The invoice (and therefore any money movement) is only created when the
    // supporter presses "Pay with Xazna" there, so no financial record is
    // written twice and the reservation path stays untouched when the flag is
    // off.
    if (PAYMENTS_ENABLED) {
      const params = new URLSearchParams({ amount: String(parsedAmount) });
      if (selectedTier?.id) params.set("tier", selectedTier.id);
      router.push(`/supporter/projects/${project.id}/checkout?${params}`);
      return;
    }

    // Second step: write the reservation to Neon, then go to confirmation.
    abortedRef.current = false;
    setPledgeStatus("processing");
    try {
      const { reservationRef } = await createReservation(
        project,
        parsedAmount,
        selectedTier?.id,
      );
      if (abortedRef.current) return;
      // Best-effort confirmation email to the supporter's own address
      // (no-op until RESEND_* is configured) — never blocks the redirect.
      void sendReservationConfirmationEmail({
        campaignName: project.name,
        amount: parsedAmount,
        tierName: selectedTier?.name ?? null,
        reservationRef,
        isUpdate: Boolean(myReservation),
      });
      // Consent-gated: __loaded is only true after AnalyticsConsent init.
      if (posthog.__loaded) {
        posthog.capture("reservation_created", {
          campaign: project.id,
          amount: parsedAmount,
          tier: selectedTier?.name ?? null,
          is_update: Boolean(myReservation),
        });
      }
      // The confirmation page reads the reservation row itself (by ref, RLS
      // supporter-scoped) — the amount param is only a first-paint fallback.
      const params = new URLSearchParams({
        amount: String(parsedAmount),
        reservation: reservationRef,
      });
      router.push(
        `/supporter/projects/${project.id}/confirmation?${params.toString()}`,
      );
    } catch {
      if (abortedRef.current) return;
      toast.error(t("processing.error"));
      setPledgeStatus("pending");
    }
  };

  const handleBackToAmountInput = () => {
    setPledgeStatus(null);
  };

  return {
    pledgeAmount,
    setPledgeAmount,
    showPledgeModal,
    pledgeStatus,
    campaignEnded,
    selectedTier,
    minimumPledge,
    handlePledge,
    handleSelectTier,
    handleModalOpenChange,
    handleConfirmPledge,
    handleBackToAmountInput,
    isPledgeDisabled,
    /** True when confirming will update an existing reservation, not create one */
    isUpdate: !PAYMENTS_ENABLED && Boolean(myReservation),
  };
}
