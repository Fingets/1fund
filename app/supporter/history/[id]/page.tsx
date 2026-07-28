/**
 * Pledge Detail Page
 *
 * Shows comprehensive details of a specific pledge.
 * Includes payment details, documents, contract, and rewards (if applicable).
 *
 * Architecture:
 * - Data fetching: _hooks/use-transaction-details.ts
 * - UI components: _components/
 * - Type definitions: ../_types/history.types.ts
 */

"use client";

import { notFound, useParams } from "next/navigation";
import { PAYMENTS_ENABLED } from "@/constants/features";
import {
  PledgeHeader,
  PaymentSection,
  DocumentsSection,
  ContractSection,
  RewardsSection,
  PledgeNotFound,
} from "./_components";
import { useTransactionDetails } from "./_hooks/use-transaction-details";

/**
 * Pledge Detail Page Component
 *
 * Orchestration layer that:
 * 1. Gets transaction ID from URL params
 * 2. Fetches transaction details via custom hook
 * 3. Composes UI components to display all pledge information
 */
export default function PledgeDetailPage() {
  // 100% mock payment content (receipt, payment method, contract) — the
  // whole page is hidden for the no-payment launch.
  if (!PAYMENTS_ENABLED) {
    notFound();
  }

  const params = useParams();
  const transactionId = params?.id as string;

  // Fetch transaction details
  const transaction = useTransactionDetails(transactionId);

  // Early return if transaction not found
  if (!transaction) {
    return <PledgeNotFound />;
  }

  return (
    <div className="space-y-8">
      {/* Pledge Header */}
      <PledgeHeader transaction={transaction} />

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
