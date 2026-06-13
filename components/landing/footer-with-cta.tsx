"use client";

import { useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

// labelKey resolves under the landing.footer translation namespace
const quickLinks = [
  { labelKey: "links.home", href: "/" },
  { labelKey: "links.campaigns", href: "#campaigns" },
  { labelKey: "links.about", href: "#about" },
  { labelKey: "links.faq", href: "#faq" },
];

// Social network names are brand names — not translated
const socialLinks = [
  { label: "Telegram", href: "https://t.me/1fund_uz" },
  { label: "Instagram", href: "#" },
  { label: "LinkedIn", href: "#" },
];

const legalLinks = [
  { labelKey: "legal.privacyPolicy", href: "/privacy-policy" },
  { labelKey: "legal.termsConditions", href: "/terms-conditions" },
  { labelKey: "legal.codeOfConduct", href: "/code-of-conduct" },
];

export default function FooterWithCTA() {
  const t = useTranslations("landing.footer");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: ctaScrollProgress } = useScroll({
    target: ctaRef,
    offset: ["start end", "end start"],
  });

  // Scale and fade animation for CTA section
  const ctaScale = useTransform(ctaScrollProgress, [0, 0.5, 1], [0.98, 1, 1]);
  const ctaOpacity = useTransform(
    ctaScrollProgress,
    [0, 0.3, 0.7, 1],
    [0, 1, 1, 0.95],
  );

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 3000);
  };

  const handleScrollTo = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <footer ref={footerRef} className="bg-white pt-20 md:pt-32">
      {/* Footer Content */}
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-8">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Link href="/" className="flex items-center mb-4">
              <span className="text-xl font-bold text-foreground tracking-tight">
                1fund
              </span>
            </Link>
            <p className="text-sm text-muted">{t("tagline")}</p>
          </motion.div>

          {/* Menu */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h3 className="font-semibold text-foreground mb-4 text-sm">
              {t("menuTitle")}
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.labelKey}>
                  {link.href.startsWith("#") ? (
                    <button
                      onClick={() => handleScrollTo(link.href)}
                      className="text-sm text-muted hover:text-foreground transition-colors"
                    >
                      {t(link.labelKey)}
                    </button>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-muted hover:text-foreground transition-colors"
                    >
                      {t(link.labelKey)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Connect */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h3 className="font-semibold text-foreground mb-4 text-sm">
              {t("connectTitle")}
            </h3>
            <ul className="space-y-2">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target={
                      social.href.startsWith("http") ? "_blank" : undefined
                    }
                    rel={
                      social.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="text-sm text-muted hover:text-foreground transition-colors"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            ref={ctaRef}
            style={{ scale: ctaScale, opacity: ctaOpacity }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <h3 className="font-semibold text-foreground text-sm">
                {t("newsletter.title")}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {t("newsletter.description")}
              </p>
            </div>

            {/* Email Form */}
            <form onSubmit={handleNewsletterSubmit} className="flex gap-3">
              <div className="relative flex-1">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("newsletter.emailPlaceholder")}
                  className="relative z-10 w-full border border-[var(--foreground)] bg-transparent px-4 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none transition-opacity"
                  required
                />
                {/* Double outline effect */}
                <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
              </div>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="relative border border-[var(--foreground)] bg-transparent text-foreground px-6 py-2 text-sm font-normal hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <span className="relative z-10">
                  {t("newsletter.subscribe")}
                </span>
                {/* Double outline effect */}
                <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
              </motion.button>
            </form>

            {/* Success Message */}
            {subscribed && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-foreground"
              >
                {t("newsletter.success")}
              </motion.p>
            )}
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
        >
          <p className="text-sm text-muted">{t("copyright")}</p>
          <div className="flex gap-6 text-sm text-muted">
            {legalLinks.map((link) => (
              <Link
                key={link.labelKey}
                href={link.href}
                className="hover:text-foreground transition-colors"
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
