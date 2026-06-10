/**
 * Hook for pledge functionality
 * Manages pledge amount, calculations, and status
 */

import { useState } from "react";
import { formatCurrency } from "@/utils/format";
import type { Project, PledgeStatus } from "../../_types/project.types";

/**
 * Hook to manage pledge state and logic
 */
export function usePledge(project: Project) {
  const [pledgeAmount, setPledgeAmount] = useState<string>("");
  const [showPledgeModal, setShowPledgeModal] = useState(false);
  const [pledgeStatus, setPledgeStatus] =
    useState<PledgeStatus>(null);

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

    // Second step: process the pledge
    setPledgeStatus("processing");
    // Simulate payment processing
    setTimeout(() => {
      setPledgeStatus("confirmed");
      setTimeout(() => {
        setShowPledgeModal(false);
        setPledgeStatus(null);
        setPledgeAmount("");
        // In a real app, this would update the portfolio state
        alert(
          `Pledge of ${formatCurrency(
            parseFloat(pledgeAmount)
          )} confirmed! This is a mock demo.`
        );
      }, 2000);
    }, 1500);
  };

  const handleBackToAmountInput = () => {
    setPledgeStatus(null);
  };

  const isPledgeDisabled =
    !pledgeAmount || parseFloat(pledgeAmount) <= 0;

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
