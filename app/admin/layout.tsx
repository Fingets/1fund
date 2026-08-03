import { requireAdmin } from "@/utils/supabase/require-role";
import AdminLayoutClient from "./_components/admin-layout-client";

// Server Component: runs requireAdmin() before any protected UI (including
// the client shell below) is ever sent to the browser. Session refresh, the
// unauthenticated gate, and admin-host isolation stay in
// proxy.ts/middleware.ts; this adds the role + active-status check
// middleware doesn't perform. AAL2/MFA enforcement stays in AdminMfaGate
// (client-side UX; the real backstop is is_admin() in the database) and the
// existing client-side role check in AdminShell is kept as defense-in-depth
// (ADR-002).
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
