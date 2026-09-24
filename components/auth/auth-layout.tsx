"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/ui/language-toggle";

export function AuthLayout({
  children,
  compact = false,
}: {
  children: ReactNode;
  compact?: boolean;
}) {
  const t = useTranslations("auth.layout");
  return (
    <div className="min-h-dvh bg-surface">
      <header className="flex min-h-20 items-center justify-between gap-4 border-b border-border px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label={t("home")}
          className="inline-flex items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-control bg-foreground text-xl font-semibold text-surface">
            1
          </span>
          <span className="text-xl font-semibold tracking-tight">Fund</span>
        </Link>
        <LanguageToggle />
      </header>
      <div
        className={
          compact
            ? "mx-auto max-w-lg px-5 py-12 sm:py-20"
            : "mx-auto grid max-w-[1440px] lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[0.9fr_1.1fr]"
        }
      >
        {!compact && (
          <aside className="hidden flex-col justify-between border-r border-border bg-background px-12 py-14 lg:flex xl:px-20">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                {t("eyebrow")}
              </p>
              <h2 className="mt-8 max-w-md text-5xl font-medium leading-[1.08] tracking-[-0.04em] xl:text-6xl">
                {t("headline")}
              </h2>
              <p className="mt-6 max-w-sm text-base leading-7 text-muted">
                {t("intro")}
              </p>
              <Link
                href="/campaigns"
                className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-border underline-offset-8 hover:decoration-foreground"
              >
                {t("explore")}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-16 border-t border-border pt-6">
              <p className="text-sm font-semibold">{t("noticeTitle")}</p>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                {t("noticeBody")}
              </p>
            </div>
          </aside>
        )}
        <main
          id="main-content"
          className={
            compact
              ? ""
              : "flex min-w-0 items-center justify-center px-5 py-10 sm:px-10 lg:px-14 lg:py-12"
          }
        >
          <div className="w-full max-w-[440px]">
            <Link
              href="/"
              className="mb-8 inline-flex min-h-8 items-center gap-2 text-sm text-muted hover:text-foreground"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {t("back")}
            </Link>
            {children}
            <footer className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-5 text-xs text-muted">
              <Link
                href="/privacy-policy"
                className="hover:text-foreground hover:underline"
              >
                {t("privacy")}
              </Link>
              <Link
                href="/terms-conditions"
                className="hover:text-foreground hover:underline"
              >
                {t("terms")}
              </Link>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
