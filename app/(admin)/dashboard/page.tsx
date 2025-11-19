import {
  SalesKPI,
  OrderTrend,
  RevenueDonut,
  WeeklyPerformance,
  TopProductsTable,
} from "@/components/ui/dashboard-widgets";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";

export default async function Page() {
  const kpis = [
    { label: "In-Store Sales", value: "$ 5,704.00", sub: "+ 25%" },
    { label: "Online Sales", value: "$ 2,304.00", sub: "- 10%" },
    { label: "Total Sales", value: "$ 7,704.00", sub: "+ 25%" },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Overview"
        subtitle="Insights for the last week"
        right={<ActionButton label="Export Report" />}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SalesKPI items={kpis} />
        <OrderTrend />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RevenueDonut />
        <WeeklyPerformance />
      </div>
      <TopProductsTable />
    </div>
  );
}
