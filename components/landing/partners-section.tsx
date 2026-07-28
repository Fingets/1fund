"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

/**
 * NOT rendered on the landing page for the no-payment launch (removed from
 * app/page.tsx composition): payments are not integrated yet, so a payment
 * partners marquee would be dishonest. The heading copy is already
 * future-tense ("Payments will launch with…") so this section can be re-added
 * to the composition when payment integration ships.
 */

// Payment partner brand names are not translated
const partners = ["Payme", "Uzcard", "Humo"];

export default function PartnersSection() {
  const t = useTranslations("landing.partners");

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
            {/* Left side - Small label */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="md:col-span-3 flex items-center gap-3"
            >
              <div className="w-2 h-2 rounded-full bg-[var(--foreground)] flex-shrink-0"></div>
              <span className="text-sm md:text-base font-bold text-foreground uppercase tracking-wide">
                {t("label")}
              </span>
            </motion.div>

            {/* Right side - Large heading */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="md:col-span-9"
            >
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground leading-tight text-right">
                {t("heading")}
              </h2>
            </motion.div>
          </div>
        </motion.div>

        {/* Partner logos */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {partners.map((name, index) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex items-center justify-center bg-white py-10 md:py-14"
            >
              <span className="text-2xl md:text-3xl font-bold text-muted hover:text-foreground transition-colors tracking-tight">
                {name}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
