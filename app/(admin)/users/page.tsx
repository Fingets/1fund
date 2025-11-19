import UsersTable from "@/components/users-table";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import { listUsers } from "@/services/users-service";

export default async function Page() {
  const users = await listUsers();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        subtitle="Manage users, roles and status"
        right={<ActionButton label="Add User" event="app:create-user" />}
      />
      <UsersTable
        users={users}
        searchable={true}
        searchPlaceholder="Search users..."
        pageSize={10}
        showPagination={true}
      />
    </div>
  );
}
