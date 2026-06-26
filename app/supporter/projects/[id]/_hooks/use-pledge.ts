/**
 * Hook for pledge functionality
 * Manages pledge amount, status, and the real pledge write (E2.4); on success
 * the supporter is taken to the pledge confirmation page (4.5) with the
 * server-generated txn_ref. Closing the modal mid-processing abandons the
 * pending redirect, and ended campaigns cannot open the pledge flow at all.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type {
  Project,
  PledgeStatus,
  PaymentMethod,
} from "../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";
import { parsePledgeAmount } from "../_utils/parse-pledge-amount";
import { createPledge } from "@/services/pledge-service";

/**
 * Hook to manage pledge state and logic
 */
export function usePledge(project: Project) {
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("payme");
  // Set when the modal closes or the page unmounts — guards against navigating
  // (or touching state) after an in-flight pledge resolves.
  const abortedRef = useRef(false);

  const campaignEnded = project.campaignEndDate
    ? new Date(project.campaignEndDate).getTime() < now
    : false;

  // A chosen tier raises the floor to its own price; otherwise the lowest tier.
  const minimumPledge = selectedTier?.amountUZS ?? project.minimumContribution ?? 0;
  const parsedAmount = parsePledgeAmount(pledgeAmount);
  const isPledgeDisabled = parsedAmount === null || parsedAmount < minimumPledge;

  // Never navigate after the page is gone
  useEffect(() => {
    return () => {
      abortedRef.current = true;
    };
  }, []);

  /** Generic "Support this campaign" — no tier; server auto-matches by amount. */
  const handlePledge = () => {
    if (campaignEnded) return;
    abortedRef.current = false;
    setSelectedTier(null);
    setPledgeAmount("");
    setPaymentMethod("payme");
    setShowPledgeModal(true);
    setPledgeStatus(null);
  };

  /** «Выбрать» on a specific tier — prefill its amount and claim that tier. */
  const handleSelectTier = (tier: RewardTier) => {
    if (campaignEnded) return;
    abortedRef.current = false;
    setSelectedTier(tier);
    setPledgeAmount(String(tier.amountUZS));
    setPaymentMethod("payme");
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

    // Second step: write the pledge to Supabase, then go to confirmation.
    if (parsedAmount === null) return;
    abortedRef.current = false;
    setPledgeStatus("processing");
    try {
      const { txnRef } = await createPledge(
        project,
        parsedAmount,
        selectedTier?.id,
      );
      if (abortedRef.current) return;
      router.push(
        `/supporter/projects/${project.id}/confirmation?amount=${parsedAmount}&txn=${txnRef}&method=${paymentMethod}`,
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
    paymentMethod,
    setPaymentMethod,
    handlePledge,
    handleSelectTier,
    handleModalOpenChange,
    handleConfirmPledge,
    handleBackToAmountInput,
    isPledgeDisabled,
  };
}
