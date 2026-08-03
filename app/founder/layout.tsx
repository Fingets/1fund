import { requireFounder } from "@/utils/supabase/require-role";
import FounderLayoutClient from "./_components/founder-layout-client";

// Server Component: runs requireFounder() before any protected UI (including
// the client shell below) is ever sent to the browser. Session refresh and
// the unauthenticated gate stay in proxy.ts/middleware.ts; this adds the
// role + active-status check middleware doesn't perform. The existing
// client-side check in FounderShell is kept as defense-in-depth (ADR-002).
export default async function FounderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireFounder();
  return <FounderLayoutClient>{children}</FounderLayoutClient>;
}
