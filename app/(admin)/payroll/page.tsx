import PageHeader from "@/components/ui/page-header";
import DataEmpty from "@/components/ui/data-empty";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Payroll" subtitle="Employee payments and payroll" />
      <DataEmpty description="No payroll data found." />
    </div>
  );
}
