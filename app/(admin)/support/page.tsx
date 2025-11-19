import PageHeader from "@/components/ui/page-header";
import DataEmpty from "@/components/ui/data-empty";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        subtitle="Guides and support tickets"
      />
      <DataEmpty description="No support tickets found." />
    </div>
  );
}
