"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClassName } from "@/components/ui/button";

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
          className="bg-white rounded-3xl p-5 sm:p-8 lg:p-12"
        >
          <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-8 lg:gap-12 items-stretch">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, y: -30 }}
              whileInView={{ opacity: 1, y: 0 }}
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

              {/* Brand statement; no unavailable video controls. */}
              <div className="relative flex-1 flex flex-col">
                <div className="relative bg-black rounded-2xl overflow-hidden h-[300px] md:h-[350px]">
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
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="min-w-0 break-words space-y-8 flex flex-col justify-between"
            >
              {/* Heading */}
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground leading-tight">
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
              <Link
                href="/campaigns"
                className={`${buttonClassName("outline")} w-fit`}
              >
                {t("exploreProjects")}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
