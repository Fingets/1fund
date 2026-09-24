import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { LocaleProvider } from "@/components/layout/locale-provider";
import { AnalyticsConsent } from "@/components/layout/analytics-consent";
import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
  OG_IMAGE,
} from "@/constants/site";
import { searchEngineVerification } from "@/utils/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Geist ships no Cyrillic glyphs, so Russian text fell through to whatever
// the OS provides (inconsistent metrics per device). Inter's Cyrillic subset
// slots in as the next font in the stack: Latin keeps rendering in Geist,
// Cyrillic renders in Inter instead of a random system fallback.
const interCyrillic = Inter({
  variable: "--font-inter-cyrillic",
  subsets: ["cyrillic"],
});

// UZ-first: matches <html lang="uz"> and what crawlers index (see
// constants/site.ts note). Campaign pages compose their own titles from data.
const SITE_TITLE = "1fund — Oʻzbekistonning mukofotli kraudfanding platformasi";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · 1fund",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "1fund",
    "kraudfanding",
    "crowdfunding",
    "Oʻzbekiston",
    "Uzbekistan",
    "mukofotli kraudfanding",
    "mahalliy loyihalar",
    "startaplar",
    "краудфандинг",
    "Узбекистан",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  // Google / Yandex / Bing ownership tags, from build-time env (utils/seo.ts).
  // No canonical here on purpose: a root-layout canonical would be inherited
  // by every page that doesn't override it, pointing them all at "/".
  verification: searchEngineVerification(process.env),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Default locale is UZ; LocaleProvider syncs <html lang> to a stored
    // EN/RU choice after hydration.
    <html lang="uz">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${interCyrillic.variable} antialiased`}
      >
        <LocaleProvider>
          {children}
          <Toaster richColors position="top-right" />
          <AnalyticsConsent />
        </LocaleProvider>
      </body>
    </html>
  );
}
