"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import type { LandingTestimonial } from "@/app/_data/landing";

/**
 * Testimonials — live rows from the `testimonials` table (published only,
 * admin-curated at /admin/testimonials), fetched server-side in
 * app/_data/landing.ts. Quote text is data content and renders as stored
 * (never translated). The "Sample" badge stays until the seeded illustrative
 * quotes are replaced with real ones. Hidden when there are no rows.
 */

// Display-only translation keys for the role data values
const ROLE_KEYS: Record<LandingTestimonial["role"], string> = {
  Supporter: "roles.supporter",
  Creator: "roles.creator",
};

export default function Testimonials({
  testimonials,
}: {
  testimonials: LandingTestimonial[];
}) {
  if (testimonials.length === 0) return null;
  return <PublishedTestimonials testimonials={testimonials} />;
}

function PublishedTestimonials({
  testimonials,
}: {
  testimonials: LandingTestimonial[];
}) {
  const t = useTranslations("landing.testimonials");
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Fade and slide animation for header
  const headerOpacity = useTransform(
    scrollYProgress,
    [0, 0.3, 0.7, 1],
    [0, 1, 1, 0.8],
  );
  const headerY = useTransform(scrollYProgress, [0, 0.3], [30, 0]);

  // Duplicate testimonials for seamless infinite scroll
  const duplicatedTestimonials = [
    ...testimonials,
    ...testimonials,
    ...testimonials,
  ];

  return (
    <>
      <section
        ref={sectionRef}
        className="py-20 md:py-32 bg-background overflow-hidden"
      >
        <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Section: Label and Heading */}
          <motion.div
            style={{ opacity: headerOpacity, y: headerY }}
            className="grid md:grid-cols-2 gap-8 md:gap-16 mb-12"
          >
            {/* Left: Label */}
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
              <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted">
                {t("sample")}
              </span>
            </motion.div>

            {/* Right: Large Heading */}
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
          </motion.div>
        </div>

        {/* Infinite Scrolling Rows - Full Width */}
        <div className="space-y-6">
          {/* Row 1: Scroll Right to Left */}
          <div className="relative overflow-hidden w-full py-4">
            <div className="flex gap-4 animate-scroll-right">
              {duplicatedTestimonials.map((testimonial, index) => (
                <motion.button
                  key={`right-${index}`}
                  onClick={() => router.push("/register")}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-shrink-0 w-[320px] md:w-[380px] bg-white border border-border p-6 rounded-2xl hover:border-[var(--foreground)] transition-all text-left"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-10 w-10 border border-[var(--foreground)] bg-transparent flex items-center justify-center text-foreground font-bold text-sm flex-shrink-0">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground text-sm mb-1">
                        {testimonial.name}
                      </div>
                      <div className="text-xs text-muted">
                        {t(ROLE_KEYS[testimonial.role])}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed line-clamp-3">
                    &quot;{testimonial.feedback}&quot;
                  </p>
                  <div className="mt-4 pt-4 border-t border-border">
                    <span className="text-xs text-foreground">
                      {testimonial.projectSupported}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Row 2: Scroll Left to Right */}
          <div className="relative overflow-hidden w-full py-4">
            <div className="flex gap-4 animate-scroll-left">
              {duplicatedTestimonials.map((testimonial, index) => (
                <motion.button
                  key={`left-${index}`}
                  onClick={() => router.push("/register")}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-shrink-0 w-[320px] md:w-[380px] bg-white border border-border p-6 rounded-2xl hover:border-[var(--foreground)] transition-all text-left"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-10 w-10 border border-[var(--foreground)] bg-transparent flex items-center justify-center text-foreground font-bold text-sm flex-shrink-0">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground text-sm mb-1">
                        {testimonial.name}
                      </div>
                      <div className="text-xs text-muted">
                        {t(ROLE_KEYS[testimonial.role])}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed line-clamp-3">
                    &quot;{testimonial.feedback}&quot;
                  </p>
                  <div className="mt-4 pt-4 border-t border-border">
                    <span className="text-xs text-foreground">
                      {testimonial.projectSupported}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
