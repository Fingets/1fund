"use client";

import DataTable, { ColumnDef } from "@/components/ui/data-table";

type Product = {
  id: string;
  name: string;
  product: string;
  category: string;
  qty: number;
  price: string;
  expiry: string;
};

type ProductsTableProps = {
  products: Product[];
  pageSize?: number;
  showPagination?: boolean;
};

const columns: ColumnDef<Product>[] = [
  { accessorKey: "name", header: "Name", enableSorting: true },
  { accessorKey: "product", header: "Product", enableSorting: true },
  { accessorKey: "category", header: "Category", enableSorting: true },
  { accessorKey: "qty", header: "Quantity", enableSorting: true },
  { accessorKey: "price", header: "Total Price", enableSorting: true },
  { accessorKey: "expiry", header: "Expiry Date", enableSorting: true },
];

export default function ProductsTable({
  products,
  pageSize = 10,
  showPagination = true,
}: ProductsTableProps) {
  return (
    <DataTable<Product>
      columns={columns}
      data={products}
      pageSize={pageSize}
      showPagination={showPagination}
    />
  );
}

export type { Product };
