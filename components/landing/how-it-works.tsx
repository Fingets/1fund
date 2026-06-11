"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from "next-intl";

// Translation keys under landing.howItWorks.<journeyKey>.<stepKey>
const STEP_KEYS = ["step1", "step2", "step3", "step4"] as const;

function StepsColumn({
  label,
  journeyKey,
  delay,
}: {
  label: string;
  journeyKey: "supporters" | "creators";
  delay: number;
}) {
  const t = useTranslations("landing.howItWorks");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay }}
      className="space-y-8"
    >
      <h3 className="text-xl md:text-2xl font-bold text-foreground">{label}</h3>
      <ol className="space-y-6">
        {STEP_KEYS.map((stepKey, index) => (
          <motion.li
            key={stepKey}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: delay + index * 0.1 }}
            className="flex items-start gap-4"
          >
            <span className="flex-shrink-0 w-9 h-9 rounded-full border border-[var(--foreground)] flex items-center justify-center text-sm font-semibold text-foreground">
              {index + 1}
            </span>
            <div className="space-y-1">
              <h4 className="text-base md:text-lg font-semibold text-foreground">
                {t(`${journeyKey}.${stepKey}.title`)}
              </h4>
              <p className="text-sm md:text-base text-muted leading-relaxed">
                {t(`${journeyKey}.${stepKey}.description`)}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>
    </motion.div>
  );
}

export default function HowItWorks() {
  const t = useTranslations("landing.howItWorks");
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 1]);
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.3, 0.7, 1],
    [0, 1, 1, 0.8],
  );

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="py-20 md:py-32 bg-background"
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Section: Label and Heading */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-16 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
            <span className="text-base md:text-lg font-semibold text-foreground">
              {t("label")}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground leading-tight text-right">
              {t("heading")}
            </h2>
          </motion.div>
        </div>

        {/* White Box with the two journeys */}
        <motion.div
          style={{ scale, opacity }}
          className="bg-white rounded-3xl p-8 md:p-12 lg:p-16"
        >
          <div className="grid md:grid-cols-2 gap-12 md:gap-16">
            <StepsColumn
              label={t("supportersTitle")}
              journeyKey="supporters"
              delay={0.1}
            />
            <StepsColumn
              label={t("creatorsTitle")}
              journeyKey="creators"
              delay={0.2}
            />
          </div>

          {/* All-or-nothing strip */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 pt-8 border-t border-border text-center text-sm md:text-base text-muted"
          >
            {t("strip.prefix")}{" "}
            <span className="font-semibold text-foreground">
              {t("strip.highlight")}
            </span>
            {t("strip.suffix")}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
