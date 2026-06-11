"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";

// Copy lives under landing.whyChooseUs.features.<key> in the message catalog
const features = [
  {
    titleKey: "features.secure.title",
    descriptionKey: "features.secure.description",
    icon: "secure",
  },
  {
    titleKey: "features.shariah.title",
    descriptionKey: "features.shariah.description",
    icon: "shariah",
  },
  {
    titleKey: "features.payments.title",
    descriptionKey: "features.payments.description",
    icon: "payments",
  },
  {
    titleKey: "features.language.title",
    descriptionKey: "features.language.description",
    icon: "language",
  },
  {
    titleKey: "features.projects.title",
    descriptionKey: "features.projects.description",
    icon: "projects",
  },
];

const iconMap = {
  secure: "/images/security.png",
  shariah: "/images/handshake.png",
  payments: "/images/card.png",
  language: "/images/languages.png",
  projects: "/images/rocket.png",
};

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

        {/* Grid: 2 cards on top, 3 cards on bottom */}
        <div className="space-y-8">
          {/* Top row - 2 cards filling full width */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[0].icon as keyof typeof iconMap]}
                    alt={t(features[0].titleKey)}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {t(features[0].titleKey)}
                  </h3>
                  <p className="text-base md:text-lg text-muted leading-relaxed">
                    {t(features[0].descriptionKey)}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[1].icon as keyof typeof iconMap]}
                    alt={t(features[1].titleKey)}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {t(features[1].titleKey)}
                  </h3>
                  <p className="text-base md:text-lg text-muted leading-relaxed">
                    {t(features[1].descriptionKey)}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom row - 3 cards filling full width */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[2].icon as keyof typeof iconMap]}
                    alt={t(features[2].titleKey)}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {t(features[2].titleKey)}
                  </h3>
                  <p className="text-base md:text-lg text-muted leading-relaxed">
                    {t(features[2].descriptionKey)}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[3].icon as keyof typeof iconMap]}
                    alt={t(features[3].titleKey)}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {t(features[3].titleKey)}
                  </h3>
                  <p className="text-base md:text-lg text-muted leading-relaxed">
                    {t(features[3].descriptionKey)}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-border hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[4].icon as keyof typeof iconMap]}
                    alt={t(features[4].titleKey)}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                    {t(features[4].titleKey)}
                  </h3>
                  <p className="text-base md:text-lg text-muted leading-relaxed">
                    {t(features[4].descriptionKey)}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
