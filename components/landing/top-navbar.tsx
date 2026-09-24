"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { buttonClassName } from "@/components/ui/button";

export default function TopNavbar() {
  const t = useTranslations("landing.navbar");
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node))
        setMobileMenuOpen(false);
    };
    const resize = () => {
      if (window.innerWidth >= 1280) setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [mobileMenuOpen]);
  const links = [
    { label: t("links.campaigns"), href: "/campaigns" },
    { label: t("links.howItWorks"), href: "/#how-it-works" },
    { label: t("links.about"), href: "/#about" },
    { label: t("links.faq"), href: "/#faq" },
  ];
  const navigation = links.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={() => setMobileMenuOpen(false)}
      aria-current={pathname === link.href ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-control px-3 text-sm font-medium transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 ${pathname === link.href ? "bg-background text-foreground" : "text-muted hover:text-foreground"}`}
    >
      {link.label}
    </Link>
  ));
  return (
    <header
      ref={header}
      className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur-md"
    >
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between gap-3">
          <BrandLogo />
          <nav
            aria-label={t("navigationLabel")}
            className="hidden items-center gap-1 xl:flex"
          >
            {navigation}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <div className="hidden items-center gap-2 xl:flex">
              <Link href="/login" className={buttonClassName("outline")}>
                {t("login")}
              </Link>
              <Link href="/register" className={buttonClassName()}>
                {t("getStarted")}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <button
              ref={menuButton}
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-control border border-border hover:bg-background focus-visible:outline-2 xl:hidden"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={t("toggleMenu")}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label={t("navigationLabel")}
            className="border-t border-border py-4 xl:hidden"
          >
            <div className="grid grid-cols-2 gap-1">{navigation}</div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={buttonClassName("outline")}
              >
                {t("login")}
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className={buttonClassName()}
              >
                {t("getStarted")}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
