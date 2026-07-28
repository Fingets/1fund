/**
 * Pledges Filters Component
 * txn_ref search + status/fulfillment selects. Stateless — the parent hook
 * owns the filter state and resets pagination on change.
 */

"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Input, Select } from "@/components/ui/form-controls";
import {
  FULFILLMENT_STATUSES,
  PLEDGE_STATUSES,
  type AdminPledgesFilters,
  type PledgeFulfillmentStatus,
  type PledgeStatus,
} from "../_types/admin-pledges.types";

interface PledgesFiltersProps {
  filters: AdminPledgesFilters;
  onFiltersChange: (filters: AdminPledgesFilters) => void;
}

export function PledgesFilters({
  filters,
  onFiltersChange,
}: PledgesFiltersProps) {
  const t = useTranslations("adminPledges");

  const statusOptions = useMemo(
    () => [
      { value: "all", label: t("filters.all") },
      ...PLEDGE_STATUSES.map((status) => ({
        value: status,
        label: t(`statusLabels.${status}`),
      })),
    ],
    [t],
  );

  const fulfillmentOptions = useMemo(
    () => [
      { value: "all", label: t("filters.all") },
      ...FULFILLMENT_STATUSES.map((status) => ({
        value: status,
        label: t(`fulfillmentLabels.${status}`),
      })),
    ],
    [t],
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Input
        value={filters.search}
        onChange={(value) => onFiltersChange({ ...filters, search: value })}
        placeholder={t("filters.searchPlaceholder")}
        className="flex-1 sm:max-w-xs"
      />
      <Select
        label={t("filters.statusLabel")}
        value={filters.statusFilter}
        onChange={(value) =>
          onFiltersChange({
            ...filters,
            statusFilter: value as PledgeStatus | "all",
          })
        }
        options={statusOptions}
        className="sm:w-48"
      />
      <Select
        label={t("filters.fulfillmentLabel")}
        value={filters.fulfillmentFilter}
        onChange={(value) =>
          onFiltersChange({
            ...filters,
            fulfillmentFilter: value as PledgeFulfillmentStatus | "all",
          })
        }
        options={fulfillmentOptions}
        className="sm:w-48"
      />
    </div>
  );
}
