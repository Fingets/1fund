"use client";

import { SectionHeading } from "./section-heading";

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
        <SectionHeading label={t("label")} heading={t("heading")} />

        {/* 2x2 grid of feature cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.titleKey}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.1 * (index + 1) }}
            >
              <div className="h-full bg-[var(--surface)] rounded-xl p-5 sm:p-6 lg:p-8 shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                <div className="w-40 sm:w-48 lg:w-56 aspect-square max-w-full mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={feature.icon}
                    alt={t(feature.titleKey)}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="min-w-0 break-words text-left">
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mb-4">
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
