/**
 * Users Filters Component
 * Search (Enter submit or 300ms debounce) + role/status selects.
 */

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Input, Select } from "@/components/ui/form-controls";
import { Icon } from "@/utils/icon-mapping";
import type {
  AdminUsersFilters,
  RoleFilter,
  StatusFilter,
} from "../_types/admin-users.types";

interface UsersFiltersProps {
  filters: AdminUsersFilters;
  onFiltersChange: (filters: AdminUsersFilters) => void;
}

export function UsersFilters({ filters, onFiltersChange }: UsersFiltersProps) {
  const t = useTranslations("adminUsers.filters");
  const [searchText, setSearchText] = useState(filters.search);

  // Debounced search commit; Enter (form submit) flushes immediately.
  useEffect(() => {
    if (searchText === filters.search) return;
    const handle = window.setTimeout(() => {
      onFiltersChange({ ...filters, search: searchText });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [searchText, filters, onFiltersChange]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (searchText !== filters.search) {
          onFiltersChange({ ...filters, search: searchText });
        }
      }}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <Input
        className="flex-1"
        value={searchText}
        onChange={setSearchText}
        placeholder={t("searchPlaceholder")}
        leading={<Icon name="search" size={16} />}
      />
      <Select
        className="sm:w-44"
        label={t("roleLabel")}
        value={filters.roleFilter}
        onChange={(value) =>
          onFiltersChange({
            ...filters,
            search: searchText,
            roleFilter: value as RoleFilter,
          })
        }
        options={[
          { value: "all", label: t("roleOptions.all") },
          { value: "founder", label: t("roleOptions.founder") },
          { value: "supporter", label: t("roleOptions.supporter") },
          { value: "admin", label: t("roleOptions.admin") },
        ]}
      />
      <Select
        className="sm:w-44"
        label={t("statusLabel")}
        value={filters.statusFilter}
        onChange={(value) =>
          onFiltersChange({
            ...filters,
            search: searchText,
            statusFilter: value as StatusFilter,
          })
        }
        options={[
          { value: "all", label: t("statusOptions.all") },
          { value: "active", label: t("statusOptions.active") },
          { value: "suspended", label: t("statusOptions.suspended") },
        ]}
      />
    </form>
  );
}
