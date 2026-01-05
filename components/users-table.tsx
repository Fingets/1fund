"use client";

import DataTable, { ColumnDef } from "@/components/ui/data-table";
import type { User } from "@/types/user";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUser } from "@/services/users-service";
import Drawer from "@/components/ui/drawer";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { Input, Select } from "@/components/ui/form-controls";
import ActionButton from "@/components/ui/action-button";
import { toast } from "sonner";

type UsersTableProps = {
  users: User[];
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  showPagination?: boolean;
};

const columnsBase: ColumnDef<User>[] = [
  {
    accessorKey: "name",
    header: "Name",
    enableSorting: true,
  },
  {
    accessorKey: "email",
    header: "Email",
    enableSorting: true,
  },
  {
    accessorKey: "role",
    header: "Role",
    enableSorting: true,
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
    cell: ({ row }) => {
      const status = row.original.status;
      const styleMap: Record<typeof status, React.CSSProperties> = {
        active: {
          background: "var(--status-active-bg)",
          color: "var(--status-active-fg)",
        },
        invited: {
          background: "var(--status-invited-bg)",
          color: "var(--status-invited-fg)",
        },
        disabled: {
          background: "var(--status-disabled-bg)",
          color: "var(--status-disabled-fg)",
        },
      };
      return (
        <span
          style={styleMap[status]}
          className={
            "inline-block rounded-full px-2 py-0.5 text-xs font-medium border border-[var(--border)]"
          }
        >
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    enableSorting: true,
    cell: ({ row }) => {
      const date = new Date(row.original.createdAt);
      return date.toLocaleDateString();
    },
  },
];

export default function UsersTable({
  users,
  searchable = true,
  searchPlaceholder = "Search users...",
  pageSize = 10,
  showPagination = true,
}: UsersTableProps) {
  const router = useRouter();
  const [rows, setRows] = useState<User[]>(users);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState("user");
  const [formStatus, setFormStatus] = useState<User["status"]>("active");

  useEffect(() => {
    setRows(users);
  }, [users]);

  useEffect(() => {
    const onCreate = () => {
      handleCreate();
    };
    window.addEventListener("app:create-user", onCreate as EventListener);
    return () =>
      window.removeEventListener("app:create-user", onCreate as EventListener);
  }, []);

  const handleView = (id: string) => {
    router.push(`/users/${id}`);
  };

  const handleEdit = (id: string) => {
    const u = rows.find((x) => x.id === id);
    if (!u) return;
    setEditing(u);
    setFormName(u.name);
    setFormEmail(u.email);
    setFormRole(u.role);
    setFormStatus(u.status);
    setDrawerOpen(true);
  };

  const handleDelete = (id: string) => {
    const u = rows.find((x) => x.id === id) || null;
    setDeleteTarget(u);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deletingId) return;
    const id = deleteTarget.id;
    setDeletingId(id);
    try {
      await deleteUser(id);
      setRows((prev) => prev.filter((u) => u.id !== id));
      toast.success("User deleted");
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  };

  const roleOptions = useMemo(
    () => [
      { label: "Admin", value: "admin" },
      { label: "Manager", value: "manager" },
      { label: "User", value: "user" },
    ],
    [],
  );

  const statusOptions = useMemo(
    () => [
      { label: "Active", value: "active" },
      { label: "Invited", value: "invited" },
      { label: "Disabled", value: "disabled" },
    ],
    [],
  );

  const resetForm = () => {
    setFormName("");
    setFormEmail("");
    setFormRole("user");
    setFormStatus("active");
  };

  const handleCreate = () => {
    setEditing(null);
    resetForm();
    setDrawerOpen(true);
  };

  const submitForm = () => {
    if (!formName || !formEmail) return;
    if (editing) {
      const updated: User = {
        ...editing,
        name: formName,
        email: formEmail,
        role: formRole,
        status: formStatus,
      };
      setRows((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      toast.success("User updated");
    } else {
      const id = Math.random().toString(36).slice(2);
      const created: User = {
        id,
        name: formName,
        email: formEmail,
        role: formRole,
        status: formStatus,
        createdAt: new Date().toISOString(),
      };
      setRows((prev) => [created, ...prev]);
      toast.success("User created");
    }
    setDrawerOpen(false);
  };

  const columns: ColumnDef<User>[] = [...columnsBase];

  return (
    <div className="space-y-4">
      <DataTable<User>
        columns={columns}
        data={rows}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        pageSize={pageSize}
        showPagination={showPagination}
        selectable
        rowMenu={(row) => [
          { label: "View", onSelect: () => handleView(row.id) },
          { label: "Edit", onSelect: () => handleEdit(row.id) },
          {
            label: "Delete",
            onSelect: () => handleDelete(row.id),
            disabled: deletingId === row.id,
            tone: "danger",
          },
        ]}
      />

      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editing ? "Edit User" : "Create User"}
        variant="default"
        overlay={true}
        size="md"
        onCloseComplete={() => {
          setEditing(null);
          resetForm();
        }}
        footer={
          <div className="grid grid-cols-2 gap-3 w-full">
            <ActionButton
              label="Cancel"
              variant="outline"
              className="w-full justify-center"
              icon="back"
              onClick={() => setDrawerOpen(false)}
            />
            <ActionButton
              label="Save"
              className="w-full justify-center"
              icon="check"
              onClick={submitForm}
            />
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Name"
            required
            value={formName}
            onChange={setFormName}
            placeholder="John Doe"
          />
          <Input
            label="Email"
            required
            type="email"
            value={formEmail}
            onChange={setFormEmail}
            placeholder="john@example.com"
          />
          <Select
            label="Role"
            value={formRole}
            onChange={setFormRole}
            options={roleOptions}
          />
          <Select
            label="Status"
            value={formStatus}
            onChange={(v) => setFormStatus(v as User["status"])}
            options={statusOptions}
          />
        </div>
      </Drawer>

      <ConfirmationModal
        open={!!deleteTarget}
        title="Delete user"
        description={
          deleteTarget ? (
            <span>
              Are you sure you want to delete <b>{deleteTarget.name}</b>?
            </span>
          ) : null
        }
        tone="danger"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={!!deletingId}
      />
    </div>
  );
}
