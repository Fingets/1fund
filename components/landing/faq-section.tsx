"use client";

import { useState, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import { useTranslations } from "next-intl";
import AnimatedText from "@/components/ui/animated-text";

// Question/answer copy lives under landing.faq.items.<key>
const FAQ_KEYS = [
  "howItWorks",
  "pledgeSafety",
  "missedGoal",
  "verification",
  "fees",
  "rewardDelivery",
] as const;

export default function FAQSection() {
  const t = useTranslations("landing.faq");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [animationKeys, setAnimationKeys] = useState<Record<number, number>>(
    {},
  );
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Rotate and fade animation for header
  const headerOpacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.8, 1],
    [0, 1, 1, 0.9],
  );
  const headerRotate = useTransform(scrollYProgress, [0, 0.5], [2, 0]);

  const toggleFAQ = (index: number) => {
    if (openIndex === index) {
      setOpenIndex(null);
    } else {
      setOpenIndex(index);
      // Increment animation key to trigger re-animation
      setAnimationKeys((prev) => ({
        ...prev,
        [index]: (prev[index] || 0) + 1,
      }));
    }
  };

  return (
    <section ref={sectionRef} id="faq" className="py-20 md:py-32 bg-background">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Section: Label and Heading */}
        <motion.div
          style={{ opacity: headerOpacity, rotate: headerRotate }}
          className="grid md:grid-cols-2 gap-8 md:gap-16 mb-12"
        >
          {/* Left: Label */}
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
            <span className="text-base md:text-lg font-semibold text-foreground">
              <AnimatedText
                text={t("label")}
                splitBy="characters"
                delay={0}
                stagger={0.1}
              />
            </span>
          </div>

          {/* Right: Large Heading */}
          <div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground leading-tight text-right">
              <AnimatedText
                text={t("heading")}
                splitBy="words"
                delay={0.2}
                stagger={0.05}
              />
            </h2>
          </div>
        </motion.div>

        {/* FAQ Items */}
        <div className="space-y-2">
          {FAQ_KEYS.map((faqKey, index) => (
            <motion.div
              key={faqKey}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.5,
                delay: index * 0.05,
              }}
              className="border-b border-border bg-white"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full p-6 md:p-8 text-left flex items-center justify-between gap-4 hover:opacity-70 transition-opacity"
              >
                <h3 className="text-base md:text-lg font-normal text-foreground flex-1">
                  <AnimatedText
                    text={t(`items.${faqKey}.question`)}
                    splitBy="words"
                    delay={index * 0.05}
                    stagger={0.02}
                    duration={0.3}
                    useScroll={true}
                  />
                </h3>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex-shrink-0"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-foreground"
                  >
                    <path
                      d="M5 7.5L10 12.5L15 7.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 md:px-8 pb-6 md:pb-8 pt-0">
                      <p className="text-base text-foreground leading-relaxed">
                        <AnimatedText
                          text={t(`items.${faqKey}.answer`)}
                          splitBy="words"
                          delay={0.1}
                          stagger={0.03}
                          duration={0.3}
                          animateKey={animationKeys[index] || 0}
                        />
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
