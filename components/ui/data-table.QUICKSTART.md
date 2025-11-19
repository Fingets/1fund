# DataTable Quick Start Guide

## What Changed?

The DataTable component has been upgraded to use **TanStack Table (React Table v8)**, providing powerful features like sorting, pagination, and filtering.

## Quick Migration Guide

### Before (Old Format)

```tsx
<DataTable<User>
  columns={[
    { key: "name", header: "Name" },
    { key: "email", header: "Email" },
    {
      key: "status",
      header: "Status",
      render: (value, row) => <span>{value}</span>,
    },
  ]}
  data={users}
/>
```

### After (New Format)

```tsx
import DataTable, { ColumnDef } from "@/components/ui/data-table";

const columns: ColumnDef<User>[] = [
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
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <span>{row.original.status}</span>,
    enableSorting: true,
  },
];

<DataTable columns={columns} data={users} searchable={true} pageSize={10} />;
```

## Key Changes

1. **Column Definition**: Use `ColumnDef<T>[]` instead of `Column<T>[]`
2. **Accessor**: Use `accessorKey` instead of `key`
3. **Custom Rendering**: Use `cell: ({ row }) => ...` instead of `render: (value, row) => ...`
4. **Data Access**: Use `row.original.fieldName` to access the full row data
5. **Sorting**: Add `enableSorting: true` to enable sorting for a column
6. **Search**: Built-in global search with `searchable={true}`
7. **Pagination**: Built-in pagination with `showPagination={true}`

## Common Patterns

### 1. Simple Text Column

```tsx
{
  accessorKey: "name",
  header: "Name",
  enableSorting: true,
}
```

### 2. Formatted Value

```tsx
{
  accessorKey: "price",
  header: "Price",
  cell: ({ row }) => `$${row.original.price.toFixed(2)}`,
  enableSorting: true,
}
```

### 3. Status Badge

```tsx
{
  accessorKey: "status",
  header: "Status",
  cell: ({ row }) => {
    const status = row.original.status;
    const colors = {
      active: "text-green-600",
      inactive: "text-red-600",
    };
    return (
      <span className={colors[status]}>
        {status}
      </span>
    );
  },
}
```

### 4. Action Buttons

```tsx
{
  id: "actions",
  header: "Actions",
  cell: ({ row }) => (
    <div className="flex gap-2">
      <button onClick={() => handleEdit(row.original)}>
        Edit
      </button>
      <button onClick={() => handleDelete(row.original)}>
        Delete
      </button>
    </div>
  ),
}
```

### 5. Date Formatting

```tsx
{
  accessorKey: "createdAt",
  header: "Created",
  cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
  enableSorting: true,
}
```

## Component Props

```tsx
<DataTable
  columns={columns} // Required: Column definitions
  data={data} // Required: Array of data
  searchable={true} // Optional: Enable search (default: true)
  searchPlaceholder="Search..." // Optional: Search placeholder text
  pageSize={10} // Optional: Rows per page (default: 10)
  showPagination={true} // Optional: Show pagination (default: true)
/>
```

## Features

✅ **Sorting**: Click column headers to sort  
✅ **Search**: Global search across all columns  
✅ **Pagination**: Navigate through pages of data  
✅ **Type-Safe**: Full TypeScript support  
✅ **Responsive**: Works on all screen sizes  
✅ **Customizable**: Flexible cell rendering

## Examples in Codebase

- **Users Table**: `app/(admin)/users/page.tsx`
- **Dashboard Table**: `app/(admin)/dashboard/page.tsx`
- **More Examples**: `components/ui/data-table.examples.tsx`

## Need Help?

See the full documentation: `components/ui/data-table.README.md`
