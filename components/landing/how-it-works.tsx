"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

type Step = {
  title: string;
  description: string;
};

const supporterSteps: Step[] = [
  {
    title: "Browse campaigns",
    description:
      "Discover ideas from local creators — tech, food, fashion, education, and more.",
  },
  {
    title: "Pledge for a reward",
    description:
      "Pick a reward tier you like and pledge via Payme or Click. Your money is held securely until the campaign ends.",
  },
  {
    title: "Campaign succeeds — you get your reward",
    description:
      "If the goal is reached by the deadline, the creator gets funded and delivers your reward.",
  },
  {
    title: "Goal not reached — full refund",
    description:
      "If the campaign misses its goal, you get a 100% refund to your original payment method. Automatically.",
  },
];

const creatorSteps: Step[] = [
  {
    title: "Verify your identity",
    description:
      "Pass a quick KYC check so supporters know your campaign is real.",
  },
  {
    title: "Create your campaign",
    description:
      "Set a funding goal, build your reward tiers, and pick a deadline.",
  },
  {
    title: "Get funded on success",
    description:
      "Reach your goal and receive the funds, minus a 5% platform fee. Miss it, and nobody pays anything.",
  },
  {
    title: "Deliver your rewards",
    description:
      "Produce and ship the rewards, posting regular progress updates for your supporters.",
  },
];

function StepsColumn({
  label,
  steps,
  delay,
}: {
  label: string;
  steps: Step[];
  delay: number;
}) {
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
        {steps.map((step, index) => (
          <motion.li
            key={step.title}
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
                {step.title}
              </h4>
              <p className="text-sm md:text-base text-muted leading-relaxed">
                {step.description}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>
    </motion.div>
  );
}

export default function HowItWorks() {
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
              How it works
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground leading-tight text-right">
              From idea to funded — or your money back.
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
              label="For Supporters"
              steps={supporterSteps}
              delay={0.1}
            />
            <StepsColumn
              label="For Creators"
              steps={creatorSteps}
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
            Every campaign is{" "}
            <span className="font-semibold text-foreground">
              all-or-nothing
            </span>
            : creators are only funded if the goal is reached — otherwise every
            supporter is refunded in full.
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
