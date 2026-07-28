/**
 * Campaigns Filters Component
 * Name search (PostgREST metacharacters stripped in the hook) plus status and
 * category selects. Any change resets the list to page 0 via the hook.
 */

"use client";

import { useTranslations } from "next-intl";
import { Input, Select } from "@/components/ui/form-controls";
import { PROJECT_CATEGORIES } from "@/constants/categories";
import {
  CAMPAIGN_STATUSES,
  type AdminCampaignsFilters,
  type CampaignStatus,
} from "../_types/admin-campaigns.types";

type Props = {
  filters: AdminCampaignsFilters;
  onFiltersChange: (filters: AdminCampaignsFilters) => void;
};

export function CampaignsFilters({ filters, onFiltersChange }: Props) {
  const t = useTranslations("adminCampaigns.filters");
  const tStatus = useTranslations("adminCampaigns.statusLabels");

  const statusOptions = [
    { value: "all", label: t("allStatuses") },
    ...CAMPAIGN_STATUSES.map((status) => ({
      value: status,
      label: tStatus(status),
    })),
  ];

  // Category values are data — shown raw, never translated.
  const categoryOptions = [
    { value: "all", label: t("allCategories") },
    ...PROJECT_CATEGORIES.map((category) => ({
      value: category,
      label: category,
    })),
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Input
        value={filters.search}
        onChange={(value) => onFiltersChange({ ...filters, search: value })}
        placeholder={t("searchPlaceholder")}
        className="flex-1 sm:max-w-xs"
      />
      <Select
        label={t("statusLabel")}
        value={filters.statusFilter}
        onChange={(value) =>
          onFiltersChange({
            ...filters,
            statusFilter: value as CampaignStatus | "all",
          })
        }
        options={statusOptions}
        className="sm:w-48"
      />
      <Select
        label={t("categoryLabel")}
        value={filters.categoryFilter}
        onChange={(value) =>
          onFiltersChange({ ...filters, categoryFilter: value })
        }
        options={categoryOptions}
        className="sm:w-48"
      />
    </div>
  );
}
