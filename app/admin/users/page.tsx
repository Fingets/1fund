"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import PageHeader from "@/components/ui/page-header";
import LoadingState from "@/components/ui/loading-state";
import { useAdminUsersData } from "./_hooks/use-admin-users-data";
import { UsersFilters, UsersTable, UserDetailDrawer } from "./_components";
import type { AdminUserRow } from "./_types/admin-users.types";

export default function AdminUsersPage() {
  const t = useTranslations("adminUsers");
  const {
    rows,
    totalCount,
    page,
    setPage,
    filters,
    setFilters,
    loading,
    updateRowStatus,
  } = useAdminUsersData();
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <UsersFilters filters={filters} onFiltersChange={setFilters} />
      {loading ? (
        <LoadingState className="py-16" />
      ) : (
        <UsersTable
          rows={rows}
          totalCount={totalCount}
          page={page}
          onPageChange={setPage}
          onViewDetails={(user) => {
            setSelectedUser(user);
            setDrawerOpen(true);
          }}
          onStatusChange={updateRowStatus}
        />
      )}
      {selectedUser && (
        <UserDetailDrawer
          key={selectedUser.id}
          user={selectedUser}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          onClosed={() => setSelectedUser(null)}
          onStatusChange={updateRowStatus}
        />
      )}
    </div>
  );
}
