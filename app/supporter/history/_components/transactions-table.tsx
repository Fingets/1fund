/**
 * Transactions Table Component
 * Displays support history in a data table
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import DataTable, { ColumnDef } from "@/components/ui/data-table";
import DataEmpty from "@/components/ui/data-empty";
import type { Transaction } from "../_types/history.types";

interface TransactionsTableProps {
  transactions: Transaction[];
  columns: ColumnDef<Transaction>[];
  delay?: number;
}

export function TransactionsTable({
  transactions,
  columns,
  delay = 0.1,
}: TransactionsTableProps) {
  const t = useTranslations("supporterRewards.history");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      {transactions.length === 0 ? (
        <DataEmpty
          title={t("empty.title")}
          description={t("empty.description")}
          icon="empty"
        />
      ) : (
        <DataTable
          columns={columns}
          data={transactions}
          pageSize={10}
          searchable={true}
          searchPlaceholder={t("searchPlaceholder")}
        />
      )}
    </motion.div>
  );
}
