import PageHeader from "@/components/ui/page-header";
import ComingSoon from "@/components/ui/coming-soon";

export default async function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Teams" subtitle="Manage teams and roles" />
      <ComingSoon description="Team management is on the way." />
    </div>
  );
}
