import PageHeader from "@/components/ui/page-header";
import DataEmpty from "@/components/ui/data-empty";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Billing" subtitle="Billing history and invoices" />
      <DataEmpty description="No billing records found." />
    </div>
  );
}
