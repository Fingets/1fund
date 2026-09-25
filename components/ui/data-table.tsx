"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
  ColumnFiltersState,
} from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import Dropdown, { type DropdownItem } from "@/components/ui/dropdown";
import { Icon } from "@/utils/icon-mapping";
import { cn } from "@/utils/class-names";

/** Shape consumed by the row "⋯" menu (structurally matches Dropdown items). */
export type RowMenuItem = DropdownItem;

type DataTableProps<TData> = {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  showPagination?: boolean;
  selectable?: boolean;
  rowMenu?: (row: TData) => RowMenuItem[];
  /** Fit the available width; column classes control responsive visibility. */
  compact?: boolean;
  columnClassNames?: Record<string, string>;
  /**
   * Server-side pagination: `data` holds ONE page and the caller owns the page
   * state (fetching with .range() under the API max_rows cap). All four props
   * below are required together; without them the table paginates client-side
   * as before.
   */
  manualPagination?: boolean;
  pageIndex?: number;
  pageCount?: number;
  totalRows?: number;
  onPageIndexChange?: (pageIndex: number) => void;
};

export default function DataTable<TData>({
  columns,
  data,
  pageSize = 10,
  showPagination = true,
  selectable = false,
  rowMenu,
  compact = false,
  columnClassNames,
  manualPagination = false,
  pageIndex = 0,
  pageCount,
  totalRows,
  onPageIndexChange,
}: DataTableProps<TData>) {
  const t = useTranslations("shared.dataTable");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState({});
  const selectionColumn: ColumnDef<TData, unknown> | null = selectable
    ? {
        id: "select",
        header: ({ table }) => (
          <IndeterminateCheckbox
            checked={table.getIsAllRowsSelected()}
            indeterminate={table.getIsSomeRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
          />
        ),
        cell: ({ row }) => (
          <IndeterminateCheckbox
            checked={row.getIsSelected()}
            indeterminate={false}
            disabled={!row.getCanSelect()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
        size: 36,
      }
    : null;

  const menuColumn: ColumnDef<TData, unknown> | null = rowMenu
    ? {
        id: "menu",
        header: () => null,
        cell: ({ row }) => {
          // Rows with no applicable actions get no "⋯" trigger at all.
          const items = rowMenu?.(row.original) ?? [];
          if (!items.length) return null;
          return (
            <div className="relative">
              <Dropdown items={items} />
            </div>
          );
        },
        size: 48,
      }
    : null;

  const composedColumns = [
    ...(selectionColumn ? [selectionColumn] : []),
    ...columns,
    ...(menuColumn ? [menuColumn] : []),
  ];

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table's useReactTable returns unmemoizable functions; the React Compiler intentionally skips this component (sanctioned)
  const table = useReactTable({
    data,
    columns: composedColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel:
      showPagination && !manualPagination ? getPaginationRowModel() : undefined,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    manualPagination,
    ...(manualPagination ? { pageCount: pageCount ?? -1 } : {}),
    ...(manualPagination
      ? {
          onPaginationChange: (updater) => {
            const next =
              typeof updater === "function"
                ? updater({ pageIndex, pageSize })
                : updater;
            onPageIndexChange?.(next.pageIndex);
          },
        }
      : {}),
    state: {
      sorting,
      columnFilters,
      globalFilter,
      rowSelection,
      ...(manualPagination ? { pagination: { pageIndex, pageSize } } : {}),
    },
    initialState: {
      pagination: {
        pageSize,
      },
    },
    enableRowSelection: selectable,
  });

  // In manual mode the caller reports the server-side total; client mode keeps
  // counting the filtered rows.
  const totalCount = manualPagination
    ? (totalRows ?? data.length)
    : table.getFilteredRowModel().rows.length;

  return (
    <div className="min-w-0 space-y-4">
      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-[var(--surface)] shadow-sm">
        <table
          className={cn(
            "w-full text-sm table-fixed",
            !compact && "min-w-[640px]",
          )}
        >
          <thead className="bg-transparent">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn(
                      "py-3 text-left text-foreground/70 font-medium border-b border-[var(--foreground)]/10",
                      header.column.id === "select" ||
                        header.column.id === "menu"
                        ? "px-2"
                        : "px-4",
                      columnClassNames?.[header.column.id],
                    )}
                    style={
                      compact && header.column.id !== "menu"
                        ? undefined
                        : {
                            width: header.getSize()
                              ? `${header.getSize()}px`
                              : undefined,
                            minWidth: header.getSize()
                              ? `${header.getSize()}px`
                              : undefined,
                            maxWidth: header.getSize()
                              ? `${header.getSize()}px`
                              : undefined,
                          }
                    }
                  >
                    {header.isPlaceholder ? null : (
                      <div
                        className={
                          header.column.getCanSort()
                            ? "cursor-pointer select-none flex items-center gap-2"
                            : ""
                        }
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {header.column.getCanSort() && (
                          <span className="text-foreground/50">
                            {{
                              asc: "↑",
                              desc: "↓",
                            }[header.column.getIsSorted() as string] ?? "↕"}
                          </span>
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={composedColumns.length}
                  className="px-4 py-8 text-center text-foreground/50"
                >
                  {t("noData")}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={
                    (row.getIsSelected() ? "bg-[var(--foreground)]/5" : "") +
                    " border-t border-[var(--foreground)]/10 hover:bg-[var(--foreground)]/5"
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        "py-3",
                        cell.column.id === "select" || cell.column.id === "menu"
                          ? "px-2"
                          : "px-4",
                        columnClassNames?.[cell.column.id],
                      )}
                      style={
                        compact && cell.column.id !== "menu"
                          ? undefined
                          : {
                              width: cell.column.getSize()
                                ? `${cell.column.getSize()}px`
                                : undefined,
                              minWidth: cell.column.getSize()
                                ? `${cell.column.getSize()}px`
                                : undefined,
                              maxWidth: cell.column.getSize()
                                ? `${cell.column.getSize()}px`
                                : undefined,
                            }
                      }
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {showPagination && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-foreground/70">
            {t("showingResults", {
              from: table.getState().pagination.pageIndex * pageSize + 1,
              to: Math.min(
                (table.getState().pagination.pageIndex + 1) * pageSize,
                totalCount,
              ),
              total: totalCount,
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
              className="px-3 py-1 border border-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--foreground)]/5"
            >
              {"<<"}
            </button>
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="px-3 py-1 border border-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--foreground)]/5"
            >
              {"<"}
            </button>
            <span className="text-sm">
              {t("pageOf", {
                page: table.getState().pagination.pageIndex + 1,
                pageCount: table.getPageCount(),
              })}
            </span>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="px-3 py-1 border border-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--foreground)]/5"
            >
              {">"}
            </button>
            <button
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
              className="px-3 py-1 border border-border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--foreground)]/5"
            >
              {">>"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function IndeterminateCheckbox({
  checked,
  indeterminate,
  onChange,
  disabled,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <div className="relative inline-flex h-5 w-5 items-center justify-center">
      <input
        ref={ref}
        type="checkbox"
        checked={checked || false}
        onChange={onChange}
        disabled={disabled}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
      <span
        className={
          (checked
            ? "bg-neutral-900 border-neutral-900 text-white"
            : indeterminate
              ? "bg-neutral-200 border-neutral-300"
              : "bg-transparent border-border") +
          " h-5 w-5 rounded-lg border flex items-center justify-center"
        }
      >
        {checked && <Icon name="check" size={12} />}
        {indeterminate && !checked && <Icon name="minus" size={12} />}
      </span>
    </div>
  );
}

// Helper function to create columns easily
export { type ColumnDef } from "@tanstack/react-table";
