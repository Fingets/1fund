import type { Metadata } from "next";

// Password recovery is a utility page, not content: keep it out of search
// results but let crawlers follow its links.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
