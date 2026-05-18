import FounderShell from "@/components/ui/founder-shell";
import { requireRole } from "@/lib/auth";

export default async function FounderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireRole("founder");
  return (
    <FounderShell userName={profile.full_name}>{children}</FounderShell>
  );
}
