"use client";

import { useMemo } from "react";
import DataTable, { ColumnDef } from "@/components/ui/data-table";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
);

type KPI = { label: string; value: string; sub?: string };

export function SalesKPI({ items }: { items: KPI[] }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Total Sale</div>
        <button className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-xs">
          Last 7 days
        </button>
      </div>
      <div className="mt-2 text-3xl font-semibold">$ 1,952,34</div>
      <div className="mt-1 text-sm text-[var(--foreground)]/70">
        Yeah! your sales have surged by $723.12 from last month!
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {items.map((x, i) => (
          <div
            key={x.label + i}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)]/60 px-4 py-3"
          >
            <div className="text-xs text-[var(--foreground)]/70">{x.label}</div>
            <div className="mt-1 text-xl font-semibold">{x.value}</div>
            {x.sub && (
              <div className="mt-1 text-xs text-[var(--foreground)]/60">
                {x.sub}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function OrderTrend() {
  const fg = useMemo(
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#0f172a",
    [],
  );
  const accent = useMemo(
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim() || "#8a5a3b",
    [],
  );
  const data = useMemo(
    () => ({
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      datasets: [
        {
          label: "Orders",
          data: [12, 20, 14, 28, 36, 32],
          borderColor: accent,
          backgroundColor: accent,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: "#fff",
          fill: false,
        },
      ],
    }),
    [accent],
  );
  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: fg } },
        y: { grid: { color: `${fg}1A` }, ticks: { color: fg } },
      },
    }),
    [fg],
  );
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Total Order</div>
        <button className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-xs">
          •
        </button>
      </div>
      <div className="mt-2 text-2xl font-semibold">$ 467</div>
      <div className="mt-1 text-sm text-[var(--foreground)]/70">
        Yeah! your order have surged by 25 from last month!
      </div>
      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-3 h-32">
        <Line data={data} options={options as any} />
      </div>
    </div>
  );
}

export function RevenueDonut() {
  const accent = useMemo(
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim() || "#8a5a3b",
    [],
  );
  const palette = useMemo(() => {
    return [accent, "#d4a017", "#b3876b"]; // accent, warm gold, soft brown
  }, [accent]);
  const data = useMemo(
    () => ({
      labels: ["Revenue", "Sale", "Others"],
      datasets: [
        {
          data: [45, 20, 35],
          backgroundColor: palette,
          borderWidth: 0,
          hoverOffset: 4,
        },
      ],
    }),
    [palette],
  );
  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      cutout: "60%",
    }),
    [],
  );
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Revenue By Category</div>
        <button className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-xs">
          •••
        </button>
      </div>
      <div className="mt-4 grid grid-cols-[200px_1fr] gap-6">
        <div className="relative h-40 w-40">
          <Doughnut data={data} options={options as any} />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-xl font-semibold">$895</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="inline-flex items-center gap-2 text-sm">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: palette[0] }}
            />{" "}
            Revenue
          </div>
          <div className="inline-flex items-center gap-2 text-sm">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: palette[1] }}
            />{" "}
            Sale
          </div>
          <div className="inline-flex items-center gap-2 text-sm">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: palette[2] }}
            />{" "}
            Others
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeeklyPerformance() {
  const labels = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
  const colors = [
    "#f3d6c6",
    "#ead7c5",
    "#d6b89c",
    "#caa07f",
    "#f0caa6",
    "#deb992",
    "#c8a786",
  ];
  const fg = useMemo(
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--foreground")
        .trim() || "#0f172a",
    [],
  );
  const data = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Sales",
          data: [28, 18, 42, 16, 30, 24, 34],
          backgroundColor: colors,
          borderRadius: 12,
        },
      ],
    }),
    [],
  );
  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: fg } },
        y: { grid: { color: `${fg}1A` }, ticks: { color: fg } },
      },
    }),
    [fg],
  );
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Weekly Sales Performance</div>
        <button className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 text-xs">
          This Week
        </button>
      </div>
      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4 h-48">
        <Bar data={data} options={options as any} />
      </div>
    </div>
  );
}

type Product = {
  name: string;
  product: string;
  category: string;
  qty: number;
  price: string;
  expiry: string;
};

export function TopProductsTable() {
  const rows: Product[] = [
    {
      name: "Susan Williams",
      product: "Medicine Two",
      category: "Category Three",
      qty: 1,
      price: "$ 152.00",
      expiry: "Apr 22, 2015 12:00 AM",
    },
    {
      name: "Julia Green",
      product: "Pain Relief",
      category: "Analgesic",
      qty: 3,
      price: "$ 89.00",
      expiry: "Jan 12, 2026 12:00 AM",
    },
  ];

  const columns: ColumnDef<Product>[] = [
    { accessorKey: "name", header: "Name", enableSorting: true },
    { accessorKey: "product", header: "Product", enableSorting: true },
    { accessorKey: "category", header: "Category", enableSorting: true },
    { accessorKey: "qty", header: "Quantity", enableSorting: true },
    { accessorKey: "price", header: "Total Price", enableSorting: true },
    { accessorKey: "expiry", header: "Expiry Date", enableSorting: true },
  ];

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
      <div className="text-lg font-medium">Top Selling Products</div>
      <div className="mt-4">
        <DataTable<Product>
          columns={columns}
          data={rows}
          pageSize={5}
          showPagination={false}
        />
      </div>
    </div>
  );
}
