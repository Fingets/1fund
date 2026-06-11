"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from "next-intl";

export default function WhoWeAre() {
  const t = useTranslations("landing.whoWeAre");
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Scale animation: starts at 0.95, reaches 1 when section is in view
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 1]);
  // Opacity animation: fades in as section enters viewport
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.3, 0.7, 1],
    [0, 1, 1, 0.8],
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-20 md:py-32 bg-background"
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          style={{ scale, opacity }}
          className="bg-white rounded-3xl p-8 md:p-12 lg:p-16"
        >
          <div className="grid md:grid-cols-[35%_65%] gap-12 md:gap-16 items-stretch">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6 flex flex-col"
            >
              {/* Label */}
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
                <span className="text-base md:text-lg font-semibold text-foreground">
                  {t("label")}
                </span>
              </div>

              {/* Video Player - Smaller and always playing */}
              <div className="relative flex-1 flex flex-col">
                <div className="relative bg-black rounded-2xl overflow-hidden h-[300px] md:h-[350px]">
                  {/* Video placeholder - always visible */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="text-3xl md:text-4xl mb-2">
                        {t("videoLine1")}
                      </div>
                      <div className="text-3xl md:text-4xl">
                        {t("videoLine2")}
                      </div>
                    </div>
                  </div>

                  {/* Animated play indicator */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="text-white"
                      >
                        <path d="M8 5v14l11-7z" fill="currentColor" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Video Title */}
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-base font-normal text-foreground">
                    {t("videoTitle")}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right Column */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="space-y-8 flex flex-col justify-between"
            >
              {/* Heading */}
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                {t("heading")}
              </h2>

              {/* Paragraphs */}
              <div className="space-y-4">
                <p className="text-base md:text-lg text-foreground leading-relaxed">
                  {t("paragraph1")}
                </p>
                <p className="text-base md:text-lg text-foreground leading-relaxed">
                  {t("paragraph2")}
                </p>
              </div>

              {/* Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="relative flex items-center gap-3 border border-[var(--foreground)] bg-transparent text-foreground px-8 py-4 text-sm font-normal hover:opacity-90 transition-opacity w-fit"
              >
                <span className="relative z-10">{t("aboutUs")}</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="relative z-10"
                >
                  <path
                    d="M6 12L10 8L6 4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {/* Double outline effect */}
                <span className="absolute inset-0 border border-[var(--foreground)] translate-x-[2px] translate-y-[2px] opacity-50"></span>
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
