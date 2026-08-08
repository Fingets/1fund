/**
 * Support History Page
 *
 * Orchestration-only page component that composes support history views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-history-data.ts (campaign_reservations)
 * - Column definitions: _hooks/use-transaction-columns.tsx
 * - CSV export: _hooks/use-csv-export.ts
 * - UI components: _components/
 * - Type definitions: _types/history.types.ts
 * - Shared utilities: utils/format.ts, utils/date.ts, utils/csv.ts (global)
 */

"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import LoadingState from "@/components/ui/loading-state";
import LoadErrorState from "@/components/ui/load-error-state";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { cancelReservation } from "@/services/reservation-service";
import { HistoryHeader, TransactionsTable } from "./_components";
import { useHistoryData } from "./_hooks/use-history-data";
import { useTransactionColumns } from "./_hooks/use-transaction-columns";
import { useCSVExport } from "./_hooks/use-csv-export";
import type { Transaction } from "./_types/history.types";

/**
 * Support History Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches data via custom hook
 * 2. Gets column definitions via custom hook
 * 3. Handles CSV export via custom hook
 * 4. Composes UI components
 */
export default function SupportHistoryPage() {
  const t = useTranslations("supporterRewards.history");

  // Data layer - the logged-in supporter's reservations from Supabase
  const { transactions, loading, error, refresh } = useHistoryData();

  // Cancel-reservation flow (active reservations only — no money moved)
  const [pendingCancel, setPendingCancel] = useState<Transaction | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const handleCancelConfirm = useCallback(async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    try {
      await cancelReservation(pendingCancel.reservationId);
      toast.success(t("cancel.success"));
      setPendingCancel(null);
      refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setCancelling(false);
    }
  }, [pendingCancel, refresh, t]);

  // Column definitions
  const columns = useTransactionColumns({ onCancelRequest: setPendingCancel });

  // CSV export
  const { exportTransactions } = useCSVExport();

  if (loading) {
    return <LoadingState />;
  }

  // A failed load is not an empty history — offer a retry instead.
  if (error) {
    return <LoadErrorState onRetry={refresh} />;
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <HistoryHeader onExport={() => exportTransactions(transactions)} />

      {/* Transactions Table */}
      <TransactionsTable transactions={transactions} columns={columns} />

      {pendingCancel && (
        <ConfirmationModal
          open
          tone="danger"
          title={t("cancel.confirmTitle")}
          description={t("cancel.confirmBody", {
            ref: pendingCancel.transactionId,
            campaign: pendingCancel.projectName,
          })}
          confirmText={t("cancel.confirmCta")}
          cancelText={t("cancel.keep")}
          loading={cancelling}
          onConfirm={handleCancelConfirm}
          onCancel={() => setPendingCancel(null)}
        />
      )}
    </div>
  );
}
