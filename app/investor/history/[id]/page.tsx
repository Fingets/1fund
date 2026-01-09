/**
 * Investment Detail Page
 *
 * Shows comprehensive details of a specific investment transaction.
 * Includes payment details, documents, contract, and rewards (if applicable).
 *
 * Architecture:
 * - Data fetching: _hooks/use-transaction-details.ts
 * - UI components: _components/
 * - Type definitions: ../_types/history.types.ts
 */

"use client";

import { useParams } from "next/navigation";
import {
  InvestmentHeader,
  PaymentSection,
  DocumentsSection,
  ContractSection,
  RewardsSection,
  InvestmentNotFound,
} from "./_components";
import { useTransactionDetails } from "./_hooks/use-transaction-details";

/**
 * Investment Detail Page Component
 *
 * Orchestration layer that:
 * 1. Gets transaction ID from URL params
 * 2. Fetches transaction details via custom hook
 * 3. Composes UI components to display all investment information
 */
export default function InvestmentDetailPage() {
  const params = useParams();
  const transactionId = params?.id as string;

  // Fetch transaction details
  const transaction = useTransactionDetails(transactionId);

  // Early return if transaction not found
  if (!transaction) {
    return <InvestmentNotFound />;
  }

  return (
    <div className="space-y-8">
      {/* Investment Header */}
      <InvestmentHeader transaction={transaction} />

      {/* Payment Details */}
      <PaymentSection transaction={transaction} />

      {/* Documents */}
      <DocumentsSection transaction={transaction} />

      {/* Contract */}
      <ContractSection transaction={transaction} />

      {/* Rewards (only for reward-based and crowdfunding) */}
      <RewardsSection transaction={transaction} />
    </div>
  );
}
