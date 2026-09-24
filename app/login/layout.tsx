import type { Metadata } from "next";

// Sign-in is an entry point, not content: keep it out of search results but
// let crawlers follow its links.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
