/**
 * Refunds Filters Component
 * Single status select over the `refund_status` enum. Any change resets the
 * list to page 0 via the hook.
 */

"use client";

import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/form-controls";
import {
  REFUND_STATUSES,
  type RefundStatusFilter,
} from "../_types/admin-refunds.types";

type Props = {
  statusFilter: RefundStatusFilter;
  onStatusFilterChange: (filter: RefundStatusFilter) => void;
};

export function RefundsFilters({ statusFilter, onStatusFilterChange }: Props) {
  const t = useTranslations("adminRefunds.filters");
  const tStatus = useTranslations("adminRefunds.statusLabels");

  const statusOptions = [
    { value: "all", label: t("all") },
    ...REFUND_STATUSES.map((status) => ({
      value: status,
      label: tStatus(status),
    })),
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Select
        label={t("statusLabel")}
        value={statusFilter}
        onChange={(value) => onStatusFilterChange(value as RefundStatusFilter)}
        options={statusOptions}
        className="sm:w-48"
      />
    </div>
  );
}
