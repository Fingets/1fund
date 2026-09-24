import type { Metadata } from "next";

// The page is a client component, so its metadata lives here. The title
// matches the page's own (English, pending lawyer review) heading.
export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
