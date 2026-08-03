import { requireSupporter } from "@/utils/supabase/require-role";
import SupporterLayoutClient from "./_components/supporter-layout-client";

// Server Component: runs requireSupporter() before any protected UI
// (including the client shell below) is ever sent to the browser. Session
// refresh and the unauthenticated gate stay in proxy.ts/middleware.ts; this
// adds the role + active-status check middleware doesn't perform. The
// existing client-side check in SupporterShell is kept as defense-in-depth
// (ADR-002).
export default async function SupporterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireSupporter();
  return <SupporterLayoutClient>{children}</SupporterLayoutClient>;
}
