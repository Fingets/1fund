# DataTable Component

A reusable, feature-rich table component built with TanStack Table (React Table v8) for the admin panel.

## Features

- ✅ Sorting (ascending/descending)
- ✅ Global search/filtering
- ✅ Pagination with page controls
- ✅ Custom cell rendering
- ✅ TypeScript support with full type safety
- ✅ Responsive design
- ✅ Empty state handling
- ✅ Row hover effects
- ✅ Configurable options

## Installation

The component uses `@tanstack/react-table` which is already installed:

```bash
npm install @tanstack/react-table
```

## Basic Usage

```tsx
import DataTable, { ColumnDef } from "@/components/ui/data-table";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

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
    accessorKey: "role",
    header: "Role",
  },
];

function UsersTable({ users }: { users: User[] }) {
  return <DataTable columns={columns} data={users} />;
}
```

## Props

| Prop                | Type                 | Default       | Description                       |
| ------------------- | -------------------- | ------------- | --------------------------------- |
| `columns`           | `ColumnDef<TData>[]` | required      | Array of column definitions       |
| `data`              | `TData[]`            | required      | Array of data to display          |
| `searchable`        | `boolean`            | `true`        | Enable/disable global search      |
| `searchPlaceholder` | `string`             | `"Search..."` | Placeholder text for search input |
| `pageSize`          | `number`             | `10`          | Number of rows per page           |
| `showPagination`    | `boolean`            | `true`        | Enable/disable pagination         |

## Column Definition

### Basic Column

```tsx
{
  accessorKey: "name",
  header: "Name",
  enableSorting: true,
}
```

### Custom Cell Rendering

```tsx
{
  accessorKey: "status",
  header: "Status",
  cell: ({ row }) => {
    const status = row.original.status;
    return (
      <span className={`badge ${status}`}>
        {status}
      </span>
    );
  },
}
```

### Formatted Values

```tsx
{
  accessorKey: "price",
  header: "Price",
  cell: ({ row }) => `$${row.original.price.toFixed(2)}`,
  enableSorting: true,
}
```

### Action Buttons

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

### Nested Data

```tsx
{
  accessorKey: "department.name",
  header: "Department",
  enableSorting: true,
}
```

## Advanced Examples

### Table with Custom Status Colors

```tsx
const columns: ColumnDef<Order>[] = [
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      const colors = {
        pending: "text-yellow-600",
        completed: "text-green-600",
        cancelled: "text-red-600",
      };
      return (
        <span className={colors[status]}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      );
    },
  },
];
```

### Table with Date Formatting

```tsx
{
  accessorKey: "createdAt",
  header: "Created",
  cell: ({ row }) => {
    const date = new Date(row.original.createdAt);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  },
  enableSorting: true,
}
```

### Table with Images

```tsx
{
  accessorKey: "avatar",
  header: "Avatar",
  cell: ({ row }) => (
    <img
      src={row.original.avatar}
      alt={row.original.name}
      className="w-10 h-10 rounded-full"
    />
  ),
}
```

### Table with Links

```tsx
{
  accessorKey: "name",
  header: "Name",
  cell: ({ row }) => (
    <a
      href={`/users/${row.original.id}`}
      className="text-blue-600 hover:underline"
    >
      {row.original.name}
    </a>
  ),
}
```

## Configuration Options

### Disable Search

```tsx
<DataTable columns={columns} data={data} searchable={false} />
```

### Disable Pagination

```tsx
<DataTable columns={columns} data={data} showPagination={false} />
```

### Custom Page Size

```tsx
<DataTable columns={columns} data={data} pageSize={25} />
```

### Custom Search Placeholder

```tsx
<DataTable
  columns={columns}
  data={data}
  searchPlaceholder="Search users by name or email..."
/>
```

## Sorting

Sorting is enabled on a per-column basis. Add `enableSorting: true` to any column definition:

```tsx
{
  accessorKey: "name",
  header: "Name",
  enableSorting: true,  // Enable sorting for this column
}
```

Users can click on column headers to sort. The sort indicator shows:

- `↕` - Column is sortable but not currently sorted
- `↑` - Sorted ascending
- `↓` - Sorted descending

## Search/Filtering

The global search filters across all columns. It uses TanStack Table's built-in global filtering which searches through all cell values.

## Pagination

The pagination controls include:

- `<<` - First page
- `<` - Previous page
- Page indicator (e.g., "Page 1 of 5")
- `>` - Next page
- `>>` - Last page
- Results counter (e.g., "Showing 1 to 10 of 50 results")

## Styling

The component uses Tailwind CSS and CSS variables for theming. The main color variable is `--foreground` which adapts to light/dark modes.

You can customize the styling by:

1. Modifying the className props in the component
2. Wrapping the component and adding custom styles
3. Using the `cell` render function for custom cell styling

## TypeScript

The component is fully typed with TypeScript. You can define your data type and get full IntelliSense:

```tsx
type MyData = {
  id: string;
  name: string;
  value: number;
};

const columns: ColumnDef<MyData>[] = [
  // TypeScript will autocomplete available keys
  { accessorKey: "name", header: "Name" },
];

<DataTable<MyData> columns={columns} data={myData} />;
```

## Migration from Old DataTable

### Old Format

```tsx
columns={[
  { key: "name", header: "Name" },
  {
    key: "status",
    header: "Status",
    render: (value, row) => <span>{value}</span>
  }
]}
```

### New Format

```tsx
columns={[
  { accessorKey: "name", header: "Name" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <span>{row.original.status}</span>
  }
]}
```

## Performance

The component uses TanStack Table's optimized rendering and only re-renders when necessary. For very large datasets (1000+ rows), consider:

1. Server-side pagination
2. Virtual scrolling (using `@tanstack/react-virtual`)
3. Lazy loading data

## See Also

- [TanStack Table Documentation](https://tanstack.com/table/latest)
- [Column Definitions API](https://tanstack.com/table/latest/docs/guide/column-defs)
- [Examples](./data-table.examples.tsx)
