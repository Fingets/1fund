"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useTranslations } from "next-intl";

export default function StartCampaignCTA() {
  const t = useTranslations("landing.cta");

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-3xl p-5 sm:p-8 lg:p-12 text-center"
        >
          {/* Label */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
            <span className="text-base md:text-lg font-semibold text-foreground">
              {t("label")}
            </span>
          </div>

          <h2 className="break-words text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground leading-tight mb-6 max-w-3xl mx-auto">
            {t("heading")}
          </h2>

          <p className="text-base md:text-lg text-muted leading-relaxed max-w-2xl mx-auto mb-10">
            {t("body")}
          </p>

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-block"
          >
            <Link
              href="/register"
              className="relative inline-flex max-w-full items-center justify-center gap-3 rounded-control bg-foreground text-surface px-5 sm:px-8 py-4 text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <span className="relative z-10">{t("startCampaign")}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative z-10 shrink-0"
              >
                <path
                  d="M6 12L10 8L6 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
