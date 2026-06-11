/**
 * Hook for pledge functionality
 * Manages pledge amount, status, and the mock payment flow; on success the
 * supporter is taken to the pledge confirmation page (4.5). Closing the modal
 * mid-processing cancels the pending redirect, and ended campaigns cannot
 * open the pledge flow at all.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Project, PledgeStatus } from "../../_types/project.types";
import { parsePledgeAmount } from "../_utils/parse-pledge-amount";

/**
 * Hook to manage pledge state and logic
 */
export function usePledge(project: Project) {
  const router = useRouter();
  // Captured once on mount so render stays pure (react-hooks/purity)
  const [now] = useState(() => Date.now());
  const [pledgeAmount, setPledgeAmount] = useState<string>("");
  const [showPledgeModal, setShowPledgeModal] = useState(false);
  const [pledgeStatus, setPledgeStatus] = useState<PledgeStatus>(null);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const campaignEnded = project.campaignEndDate
    ? new Date(project.campaignEndDate).getTime() < now
    : false;

  const minimumPledge = project.minimumContribution || 0;
  const parsedAmount = parsePledgeAmount(pledgeAmount);
  const isPledgeDisabled = parsedAmount === null || parsedAmount < minimumPledge;

  const cancelPendingRedirect = () => {
    if (redirectTimerRef.current !== null) {
      clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
  };

  // Never navigate after the page is gone
  useEffect(() => cancelPendingRedirect, []);

  const handlePledge = () => {
    if (campaignEnded) return;
    setShowPledgeModal(true);
    setPledgeStatus(null);
  };

  /** All modal close paths (X, Escape, overlay, Cancel) go through here */
  const handleModalOpenChange = (open: boolean) => {
    if (!open) {
      // Closing mid-processing abandons the mock pledge
      cancelPendingRedirect();
      setPledgeStatus(null);
    }
    setShowPledgeModal(open);
  };

  const handleConfirmPledge = () => {
    if (pledgeStatus === "processing") return;

    if (pledgeStatus === null) {
      // First step: validate and move to pending
      if (isPledgeDisabled) return;
      setPledgeStatus("pending");
      return;
    }

    // Second step: process the pledge (mock payment)
    setPledgeStatus("processing");
    redirectTimerRef.current = setTimeout(() => {
      redirectTimerRef.current = null;
      const txnId = `TXN-${Date.now().toString(36).toUpperCase()}`;
      router.push(
        `/supporter/projects/${project.id}/confirmation?amount=${parsedAmount}&txn=${txnId}`,
      );
    }, 1500);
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
    handlePledge,
    handleModalOpenChange,
    handleConfirmPledge,
    handleBackToAmountInput,
    isPledgeDisabled,
  };
}
