/**
 * Audit Filters Component
 * Action select (the known RPC action values) plus an inclusive created_at
 * date range. Any change resets the list to page 0 via the hook.
 */

"use client";

import { IDENTITY_VERIFICATION_ENABLED } from "@/constants/features";
import { useTranslations } from "next-intl";
import { Input, Select } from "@/components/ui/form-controls";
import {
  AUDIT_ACTIONS,
  type AdminAuditFilters,
  type AuditAction,
} from "../_types/admin-audit.types";

type Props = {
  filters: AdminAuditFilters;
  onFiltersChange: (filters: AdminAuditFilters) => void;
};

export function AuditFilters({ filters, onFiltersChange }: Props) {
  const t = useTranslations("adminAudit.filters");
  const tAction = useTranslations("adminAudit.actionLabels");

  const actionOptions = [
    { value: "all", label: t("all") },
    ...AUDIT_ACTIONS.filter(
      (action) => IDENTITY_VERIFICATION_ENABLED || action !== "review_kyc",
    ).map((action) => ({
      value: action,
      label: tAction(action),
    })),
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Select
        label={t("actionLabel")}
        value={filters.actionFilter}
        onChange={(value) =>
          onFiltersChange({
            ...filters,
            actionFilter: value as AuditAction | "all",
          })
        }
        options={actionOptions}
        className="sm:w-64"
      />
      <Input
        label={t("fromLabel")}
        type="date"
        value={filters.from}
        onChange={(value) => onFiltersChange({ ...filters, from: value })}
        className="sm:w-44"
      />
      <Input
        label={t("toLabel")}
        type="date"
        value={filters.to}
        onChange={(value) => onFiltersChange({ ...filters, to: value })}
        className="sm:w-44"
      />
    </div>
  );
}
