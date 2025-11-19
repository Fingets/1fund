import PageHeader from "@/components/ui/page-header";
import ComingSoon from "@/components/ui/coming-soon";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Billing & Contact" subtitle="Payments and contacts" />
      <ComingSoon description="Billing and contact management are coming soon." />
    </div>
  );
}
