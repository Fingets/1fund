/**
 * Hook for pledge functionality
 * Manages pledge amount, status, and the mock payment flow; on success the
 * supporter is taken to the pledge confirmation page (4.5).
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Project, PledgeStatus } from "../../_types/project.types";

/**
 * Hook to manage pledge state and logic
 */
export function usePledge(project: Project) {
  const router = useRouter();
  const [pledgeAmount, setPledgeAmount] = useState<string>("");
  const [showPledgeModal, setShowPledgeModal] = useState(false);
  const [pledgeStatus, setPledgeStatus] = useState<PledgeStatus>(null);

  const handlePledge = () => {
    setShowPledgeModal(true);
    setPledgeStatus(null);
  };

  const handleConfirmPledge = () => {
    if (pledgeStatus === null) {
      // First step: validate and move to pending
      if (!pledgeAmount || parseFloat(pledgeAmount) <= 0) {
        return;
      }
      setPledgeStatus("pending");
      return;
    }

    // Second step: process the pledge (mock payment)
    setPledgeStatus("processing");
    setTimeout(() => {
      const txnId = `TXN-${Date.now().toString(36).toUpperCase()}`;
      router.push(
        `/supporter/projects/${project.id}/confirmation?amount=${encodeURIComponent(
          pledgeAmount,
        )}&txn=${txnId}`,
      );
    }, 1500);
  };

  const handleBackToAmountInput = () => {
    setPledgeStatus(null);
  };

  const isPledgeDisabled = !pledgeAmount || parseFloat(pledgeAmount) <= 0;

  return {
    pledgeAmount,
    setPledgeAmount,
    showPledgeModal,
    setShowPledgeModal,
    pledgeStatus,
    handlePledge,
    handleConfirmPledge,
    handleBackToAmountInput,
    isPledgeDisabled,
  };
}
