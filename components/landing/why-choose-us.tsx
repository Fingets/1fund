"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";

// Copy lives under landing.whyChooseUs.features.<key> in the message catalog
const features = [
  {
    titleKey: "features.secure.title",
    descriptionKey: "features.secure.description",
    icon: "/images/security.png",
  },
  {
    titleKey: "features.payments.title",
    descriptionKey: "features.payments.description",
    icon: "/images/card.png",
  },
  {
    titleKey: "features.language.title",
    descriptionKey: "features.language.description",
    icon: "/images/languages.png",
  },
  {
    titleKey: "features.projects.title",
    descriptionKey: "features.projects.description",
    icon: "/images/rocket.png",
  },
];

export default function WhyChooseUs() {
  const t = useTranslations("landing.whyChooseUs");

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16"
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

        {/* 2x2 grid of feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.titleKey}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.1 * (index + 1) }}
            >
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={feature.icon}
                    alt={t(feature.titleKey)}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {t(feature.titleKey)}
                  </h3>
                  <p className="text-base md:text-lg text-muted leading-relaxed">
                    {t(feature.descriptionKey)}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
