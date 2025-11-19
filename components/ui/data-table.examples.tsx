/**
 * DataTable Component - Usage Examples
 *
 * This file contains examples of how to use the reusable DataTable component
 * with various features like custom rendering, sorting, and actions.
 */

import DataTable, { ColumnDef } from "./data-table";

// ============================================
// EXAMPLE 1: Basic Usage
// ============================================

type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

const basicColumns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Product Name",
    enableSorting: true,
  },
  {
    accessorKey: "price",
    header: "Price",
    enableSorting: true,
  },
  {
    accessorKey: "stock",
    header: "Stock",
    enableSorting: true,
  },
];

function BasicExample({ data }: { data: Product[] }) {
  return <DataTable columns={basicColumns} data={data} pageSize={10} />;
}

// ============================================
// EXAMPLE 2: Custom Cell Rendering
// ============================================

const customColumns: ColumnDef<Product>[] = [
  {
    accessorKey: "name",
    header: "Product",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <span className="font-medium">{row.original.name}</span>
      </div>
    ),
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => (
      <span className="font-semibold">${row.original.price.toFixed(2)}</span>
    ),
    enableSorting: true,
  },
  {
    accessorKey: "stock",
    header: "Stock Status",
    cell: ({ row }) => {
      const stock = row.original.stock;
      return (
        <span
          className={`px-2 py-1 rounded text-xs ${
            stock > 10
              ? "bg-green-100 text-green-800"
              : stock > 0
                ? "bg-yellow-100 text-yellow-800"
                : "bg-red-100 text-red-800"
          }`}
        >
          {stock > 0 ? `${stock} in stock` : "Out of stock"}
        </span>
      );
    },
  },
];

function CustomRenderingExample({ data }: { data: Product[] }) {
  return (
    <DataTable
      columns={customColumns}
      data={data}
      searchable={true}
      searchPlaceholder="Search products..."
    />
  );
}

// ============================================
// EXAMPLE 3: With Action Buttons
// ============================================

type Order = {
  id: string;
  customer: string;
  total: number;
  status: "pending" | "completed" | "cancelled";
  date: string;
};

const actionColumns: ColumnDef<Order>[] = [
  {
    accessorKey: "customer",
    header: "Customer",
    enableSorting: true,
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ row }) => `$${row.original.total.toFixed(2)}`,
    enableSorting: true,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const colors = {
        pending: "bg-yellow-100 text-yellow-800",
        completed: "bg-green-100 text-green-800",
        cancelled: "bg-red-100 text-red-800",
      };
      return (
        <span className={`px-2 py-1 rounded text-xs ${colors[status]}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      );
    },
    enableSorting: true,
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => new Date(row.original.date).toLocaleDateString(),
    enableSorting: true,
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <div className="flex gap-2">
        <button
          className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          onClick={() => console.log("View", row.original)}
        >
          View
        </button>
        <button
          className="px-3 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
          onClick={() => console.log("Edit", row.original)}
        >
          Edit
        </button>
      </div>
    ),
  },
];

function ActionsExample({ data }: { data: Order[] }) {
  return (
    <DataTable
      columns={actionColumns}
      data={data}
      searchable={true}
      pageSize={5}
    />
  );
}

// ============================================
// EXAMPLE 4: Nested Data Access
// ============================================

type Employee = {
  id: string;
  name: string;
  department: {
    name: string;
    code: string;
  };
  contact: {
    email: string;
    phone: string;
  };
};

const nestedColumns: ColumnDef<Employee>[] = [
  {
    accessorKey: "name",
    header: "Employee Name",
    enableSorting: true,
  },
  {
    accessorKey: "department.name",
    header: "Department",
    enableSorting: true,
  },
  {
    accessorKey: "contact.email",
    header: "Email",
  },
  {
    accessorKey: "contact.phone",
    header: "Phone",
  },
];

function NestedDataExample({ data }: { data: Employee[] }) {
  return <DataTable columns={nestedColumns} data={data} />;
}

// ============================================
// EXAMPLE 5: Without Pagination
// ============================================

function NoPaginationExample({ data }: { data: Product[] }) {
  return (
    <DataTable
      columns={basicColumns}
      data={data}
      showPagination={false}
      searchable={true}
    />
  );
}

// ============================================
// EXAMPLE 6: Without Search
// ============================================

function NoSearchExample({ data }: { data: Product[] }) {
  return <DataTable columns={basicColumns} data={data} searchable={false} />;
}

export {
  BasicExample,
  CustomRenderingExample,
  ActionsExample,
  NestedDataExample,
  NoPaginationExample,
  NoSearchExample,
};
