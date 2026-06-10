"use client";

import { useState, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import AnimatedText from "@/components/ui/animated-text";

type FAQItem = {
  question: string;
  answer: string;
};

const faqs: FAQItem[] = [
  {
    question: "How does the platform work?",
    answer:
      "Creators post campaigns with a funding goal, a deadline, and reward tiers. You browse campaigns, choose a reward tier you like, and pledge via Payme or Click. If the campaign reaches its goal, the creator gets funded and delivers your reward. If it doesn't, you receive a full refund — automatically.",
  },
  {
    question: "Is my pledge safe?",
    answer:
      "Yes. Your money is held securely until the campaign ends. Every campaign is all-or-nothing: funds are only released to the creator if the goal is reached. We also verify the identity of every creator before their campaign goes live.",
  },
  {
    question: "What if a campaign doesn't reach its goal?",
    answer:
      "You get a 100% refund. With our all-or-nothing model, the creator receives nothing unless the campaign reaches its full goal by the deadline — so there is no risk of a half-funded project that can't deliver. Refunds are processed automatically to your original payment method.",
  },
  {
    question: "How are creators verified?",
    answer:
      "All creators go through identity verification (KYC) and campaign review before going live. We check that the project is real, the rewards are deliverable, and the creator is who they say they are. Only verified creators can launch campaigns on 1Fund.",
  },
  {
    question: "What fees do you charge?",
    answer:
      "Supporters pay a small +2% payment processing fee on top of their pledge. Creators pay a 5% platform fee — and only if their campaign succeeds. If a campaign doesn't reach its goal, nobody pays anything.",
  },
  {
    question: "When do I receive my reward?",
    answer:
      "Each reward tier shows an estimated delivery date set by the creator. After a successful campaign, creators post regular updates on production and delivery progress, and you can message them directly. If a reward is significantly delayed, our support team is there to help.",
  },
];

export default function FAQSection() {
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
    <section
      ref={sectionRef}
      id="faq"
      className="py-20 md:py-32 bg-[var(--background)]"
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Section: Label and Heading */}
        <motion.div
          style={{ opacity: headerOpacity, rotate: headerRotate }}
          className="grid md:grid-cols-2 gap-8 md:gap-16 mb-12"
        >
          {/* Left: Label */}
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
            <span className="text-base md:text-lg font-semibold text-[var(--foreground)]">
              <AnimatedText
                text="FAQ"
                splitBy="characters"
                delay={0}
                stagger={0.1}
              />
            </span>
          </div>

          {/* Right: Large Heading */}
          <div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[var(--foreground)] leading-tight text-right">
              <AnimatedText
                text="Everything about backing a campaign on 1Fund."
                splitBy="words"
                delay={0.2}
                stagger={0.05}
              />
            </h2>
          </div>
        </motion.div>

        {/* FAQ Items */}
        <div className="space-y-2">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.5,
                delay: index * 0.05,
              }}
              className="border-b border-[var(--border)] bg-white"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full p-6 md:p-8 text-left flex items-center justify-between gap-4 hover:opacity-70 transition-opacity"
              >
                <h3 className="text-base md:text-lg font-normal text-[var(--foreground)] flex-1">
                  <AnimatedText
                    text={faq.question}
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
                    className="text-[var(--foreground)]"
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
                      <p className="text-base text-[var(--foreground)] leading-relaxed">
                        <AnimatedText
                          text={faq.answer}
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
