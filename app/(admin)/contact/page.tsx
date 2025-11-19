import PageHeader from "@/components/ui/page-header";
import DataEmpty from "@/components/ui/data-empty";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Contact" subtitle="Contacts and directory" />
      <DataEmpty description="No contacts available." />
    </div>
  );
}
