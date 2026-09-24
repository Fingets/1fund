import type { Metadata } from "next";
import uzAuth from "@/messages/uz/auth.json";

// The page is a client component, so its metadata lives here. Static HTML
// renders the default locale (UZ), so the title comes from the UZ catalog.
export const metadata: Metadata = {
  title: uzAuth.register.title,
  alternates: { canonical: "/register" },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
