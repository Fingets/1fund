/**
 * Hook for investment functionality
 * Manages investment amount, calculations, and status
 */

import { useState, useMemo } from "react";
import { formatCurrency } from "@/utils/format";
import type { Project, InvestmentStatus } from "../../_types/project.types";

/**
 * Hook to manage investment state and logic
 */
export function useInvestment(project: Project) {
  const [investmentAmount, setInvestmentAmount] = useState<string>("");
  const [showInvestmentModal, setShowInvestmentModal] = useState(false);
  const [investmentStatus, setInvestmentStatus] =
    useState<InvestmentStatus>(null);

  // Calculate equity percentage based on investment amount
  const calculatedEquity = useMemo(() => {
    if (!investmentAmount || isNaN(parseFloat(investmentAmount))) {
      return 0;
    }
    const amount = parseFloat(investmentAmount);
    const projectValue =
      project.fundingGoal / ((project.equityForSale ?? 0) / 100);
    return (amount / projectValue) * 100;
  }, [investmentAmount, project]);

  const handleInvest = () => {
    setShowInvestmentModal(true);
    setInvestmentStatus(null);
  };

  const handleConfirmInvestment = () => {
    if (investmentStatus === null) {
      // First step: validate and move to pending
      if (!investmentAmount || parseFloat(investmentAmount) <= 0) {
        return;
      }
      setInvestmentStatus("pending");
      return;
    }

    // Second step: process the investment
    setInvestmentStatus("processing");
    // Simulate payment processing
    setTimeout(() => {
      setInvestmentStatus("confirmed");
      setTimeout(() => {
        setShowInvestmentModal(false);
        setInvestmentStatus(null);
        setInvestmentAmount("");
        // In a real app, this would update the portfolio state
        alert(
          `Investment of ${formatCurrency(
            parseFloat(investmentAmount)
          )} confirmed! This is a mock demo.`
        );
      }, 2000);
    }, 1500);
  };

  const handleBackToAmountInput = () => {
    setInvestmentStatus(null);
  };

  const isInvestDisabled =
    !investmentAmount || parseFloat(investmentAmount) <= 0;

  return {
    investmentAmount,
    setInvestmentAmount,
    showInvestmentModal,
    setShowInvestmentModal,
    investmentStatus,
    calculatedEquity,
    handleInvest,
    handleConfirmInvestment,
    handleBackToAmountInput,
    isInvestDisabled,
  };
}
