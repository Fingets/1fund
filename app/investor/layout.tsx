import InvestorShell from "@/components/ui/investor-shell";
import { requireRole } from "@/lib/auth";

export default async function InvestorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole("investor");
  return (
    <InvestorShell userName={profile.full_name}>{children}</InvestorShell>
  );
}
