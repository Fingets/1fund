"use client";

import { motion } from "framer-motion";
import Icon from "@/components/ui/icon";

const steps = [
  {
    title: "Create your profile",
    description: "Show your skills and experience",
    icon: "dashboard",
    delay: 0,
  },
  {
    title: "Apply to jobs",
    description: "Find work that matches your skills",
    icon: "dashboard",
    delay: 0.2,
  },
  {
    title: "Get hired",
    description: "Work securely with built-in contract management",
    icon: "dashboard",
    delay: 0.4,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-20 md:py-32 bg-gradient-to-b from-[var(--surface)] to-[var(--background)] relative overflow-hidden"
    >
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-20 w-64 h-64 bg-[var(--accent)]/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--foreground)] mb-4">
            How It{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/70 bg-clip-text text-transparent">
              Works
            </span>
          </h2>
          <p className="text-lg md:text-xl text-[var(--muted)] max-w-2xl mx-auto">
            Get started in three simple steps
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-12 relative">
          {/* Connecting line for desktop */}
          <div className="hidden md:block absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[var(--accent)]/30 to-transparent" />

          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.6,
                delay: step.delay,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative text-center flex flex-col items-center"
            >
              {/* Step number badge */}
              <motion.div
                whileHover={{ scale: 1.1, rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="absolute -top-4 left-1/2 -translate-x-1/2 h-12 w-12 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent)]/80 text-[var(--accent-contrast)] flex items-center justify-center font-bold text-lg shadow-lg z-10"
              >
                {index + 1}
              </motion.div>

              <motion.div
                whileHover={{ y: -10 }}
                className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-lg hover:shadow-2xl transition-all duration-300 w-full"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                  className="h-20 w-20 rounded-2xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/10 flex items-center justify-center mx-auto mb-6"
                >
                  <Icon
                    name={step.icon}
                    size={40}
                    className="text-[var(--accent)]"
                  />
                </motion.div>
                <h3 className="text-2xl font-bold text-[var(--foreground)] mb-3">
                  {step.title}
                </h3>
                <p className="text-[var(--muted)] leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
