import PageHeader from "@/components/ui/page-header";
import DataEmpty from "@/components/ui/data-empty";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Activity" subtitle="Recent actions and logs" />
      <DataEmpty description="No activity to display." />
    </div>
  );
}
