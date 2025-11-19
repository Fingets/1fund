import PageHeader from "@/components/ui/page-header";
import DataEmpty from "@/components/ui/data-empty";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Report" subtitle="Reports and analytics" />
      <DataEmpty description="No reports to show." />
    </div>
  );
}
