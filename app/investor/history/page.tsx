/**
 * Investment History Page
 *
 * Orchestration-only page component that composes investment history views.
 * All business logic, state management, and UI components are extracted
 * to maintain separation of concerns.
 *
 * Architecture:
 * - Data fetching: _hooks/use-history-data.ts
 * - Column definitions: _hooks/use-transaction-columns.tsx
 * - CSV export: _hooks/use-csv-export.ts
 * - UI components: _components/
 * - Type definitions: _types/history.types.ts
 * - Shared utilities: utils/format.ts, utils/date.ts, utils/csv.ts (global)
 */

"use client";

import { HistoryHeader, TransactionsTable } from "./_components";
import { useHistoryData } from "./_hooks/use-history-data";
import { useTransactionColumns } from "./_hooks/use-transaction-columns";
import { useCSVExport } from "./_hooks/use-csv-export";

/**
 * Investment History Page Component
 *
 * Minimal orchestration layer that:
 * 1. Fetches data via custom hook
 * 2. Gets column definitions via custom hook
 * 3. Handles CSV export via custom hook
 * 4. Composes UI components
 */
export default function InvestmentHistoryPage() {
  // Data layer - single source of truth
  const transactions = useHistoryData();

  // Column definitions
  const columns = useTransactionColumns();

  // CSV export
  const { exportTransactions } = useCSVExport();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <HistoryHeader onExport={() => exportTransactions(transactions)} />

      {/* Transactions Table */}
      <TransactionsTable transactions={transactions} columns={columns} />
    </div>
  );
}
