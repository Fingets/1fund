/**
 * Support-history detail page.
 *
 * Renders one real record: either a Xazna payment (TXN-…, pledges +
 * transactions) or an interest reservation (RSV-…, campaign_reservations).
 * Data comes from Supabase under the supporter's own RLS — see
 * _hooks/use-transaction-details.ts.
 *
 * The former Documents and Contract sections are intentionally not rendered:
 * neither has a backing table, so they could only ever show placeholder
 * business data. They return when a real document/contract store exists.
 */

"use client";

import { useParams } from "next/navigation";
import LoadingState from "@/components/ui/loading-state";
import {
  PledgeHeader,
  PaymentSection,
  RewardsSection,
  PledgeNotFound,
} from "./_components";
import { useTransactionDetails } from "./_hooks/use-transaction-details";

export default function PledgeDetailPage() {
  const params = useParams();
  const transactionId = params?.id as string;

  const { transaction, loading } = useTransactionDetails(transactionId);

  if (loading) return <LoadingState />;
  if (!transaction) return <PledgeNotFound />;

  return (
    <div className="space-y-8">
      <PledgeHeader transaction={transaction} />

      {/* Only a real payment has payment details to show. */}
      {transaction.payment.transactionRef && (
        <PaymentSection transaction={transaction} />
      )}

      <RewardsSection transaction={transaction} />
    </div>
  );
}
