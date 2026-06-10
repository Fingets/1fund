"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import testimonialsData from "@/mock/testimonials.json";
import { useRouter } from "next/navigation";

type Testimonial = {
  id: string;
  name: string;
  role: "Supporter" | "Creator";
  projectSupported: string;
  feedback: string;
  location?: string;
  avatarURL: string;
  pledgeAmount?: number;
  rewardTier?: string;
  fundsRaised?: number;
};

export default function Testimonials() {
  const router = useRouter();
  const testimonials = testimonialsData as Testimonial[];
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
        className="py-20 md:py-32 bg-[var(--background)] overflow-hidden"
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
              <span className="text-base md:text-lg font-semibold text-[var(--foreground)]">
                Testimonials
              </span>
            </motion.div>

            {/* Right: Large Heading */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[var(--foreground)] leading-tight text-right">
                Hear from creators and supporters who found success on our
                platform.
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
                  className="flex-shrink-0 w-[320px] md:w-[380px] bg-white border border-[var(--border)] p-6 rounded-2xl hover:border-[var(--foreground)] transition-all text-left"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-10 w-10 border border-[var(--foreground)] bg-transparent flex items-center justify-center text-[var(--foreground)] font-bold text-sm flex-shrink-0">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[var(--foreground)] text-sm mb-1">
                        {testimonial.name}
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--foreground)] leading-relaxed line-clamp-3">
                    "{testimonial.feedback}"
                  </p>
                  <div className="mt-4 pt-4 border-t border-[var(--border)]">
                    <span className="text-xs text-[var(--foreground)]">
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
                  className="flex-shrink-0 w-[320px] md:w-[380px] bg-white border border-[var(--border)] p-6 rounded-2xl hover:border-[var(--foreground)] transition-all text-left"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-10 w-10 border border-[var(--foreground)] bg-transparent flex items-center justify-center text-[var(--foreground)] font-bold text-sm flex-shrink-0">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[var(--foreground)] text-sm mb-1">
                        {testimonial.name}
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--foreground)] leading-relaxed line-clamp-3">
                    "{testimonial.feedback}"
                  </p>
                  <div className="mt-4 pt-4 border-t border-[var(--border)]">
                    <span className="text-xs text-[var(--foreground)]">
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
