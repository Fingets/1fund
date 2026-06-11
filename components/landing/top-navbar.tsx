"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Icon } from "@/utils/icon-mapping";
import { LanguageToggle } from "@/components/ui/language-toggle";

export default function TopNavbar() {
  const t = useTranslations("landing.navbar");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: t("links.campaigns"), href: "#campaigns" },
    { label: t("links.howItWorks"), href: "#how-it-works" },
    { label: t("links.about"), href: "#about" },
    { label: t("links.faq"), href: "#faq" },
  ];

  const handleScrollTo = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        setMobileMenuOpen(false);
      }
    }
  };

  return (
    <motion.nav
      initial={{ opacity: 0.1 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "linear" }}
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-sm border-b border-border"
          : "bg-white"
      }`}
    >
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, ease: "linear" }}
        className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link href="/" className="flex items-center gap-1">
              <span className="text-2xl font-bold text-foreground tracking-tight">
                1Fund
              </span>
            </Link>
          </motion.div>

          {/* Navigation Links - Desktop */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <div key={link.label}>
                {link.href.startsWith("#") ? (
                  <button
                    onClick={() => handleScrollTo(link.href)}
                    className="text-sm font-normal text-foreground hover:text-muted transition-colors"
                  >
                    {link.label}
                  </button>
                ) : (
                  <Link
                    href={link.href}
                    className="text-sm font-normal text-foreground hover:text-muted transition-colors"
                  >
                    {link.label}
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Auth Buttons - Desktop */}
          <div className="hidden md:flex items-center space-x-6">
            <LanguageToggle />
            <div>
              <Link
                href="/login"
                className="text-sm font-normal text-foreground hover:text-muted transition-colors"
              >
                {t("login")}
              </Link>
            </div>
            <div>
              <button
                onClick={() => handleScrollTo("#campaigns")}
                className="px-6 py-2 border border-[var(--foreground)] bg-transparent text-foreground text-sm font-normal hover:opacity-90 transition-opacity rounded-sm"
              >
                {t("browseCampaigns")}
              </button>
            </div>
            <div>
              <Link href="/register">
                <button className="px-6 py-2 bg-[var(--foreground)] text-[var(--background)] text-sm font-normal hover:opacity-90 transition-opacity rounded-sm">
                  {t("startCampaign")}
                </button>
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="md:hidden p-2 rounded-xl hover:bg-background transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={t("toggleMenu")}
          >
            <Icon
              name={mobileMenuOpen ? "back" : "menu"}
              size={24}
              className="text-foreground"
            />
          </motion.button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden border-t border-border overflow-hidden"
            >
              <div className="flex flex-col space-y-4 py-4">
                {navLinks.map((link) => (
                  <div key={link.label}>
                    {link.href.startsWith("#") ? (
                      <button
                        onClick={() => handleScrollTo(link.href)}
                        className="text-base font-medium text-foreground hover:text-accent transition-colors px-2 py-2 block w-full text-left"
                      >
                        {link.label}
                      </button>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-base font-medium text-foreground hover:text-accent transition-colors px-2 py-2 block"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    )}
                  </div>
                ))}

                <div className="flex flex-col space-y-2 pt-2 border-t border-border">
                  <div className="px-2 py-2">
                    <LanguageToggle />
                  </div>
                  <div>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base font-normal text-foreground hover:text-muted transition-colors px-2 py-2 block"
                    >
                      {t("login")}
                    </Link>
                  </div>
                  <div>
                    <button
                      onClick={() => handleScrollTo("#campaigns")}
                      className="block w-full px-6 py-3 border border-[var(--foreground)] bg-transparent text-foreground text-sm font-normal hover:opacity-90 transition-opacity rounded-sm text-center"
                    >
                      {t("browseCampaigns")}
                    </button>
                  </div>
                  <div>
                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-6 py-3 bg-[var(--foreground)] text-[var(--background)] text-sm font-normal hover:opacity-90 transition-opacity rounded-sm text-center"
                    >
                      {t("startCampaign")}
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.nav>
  );
}
