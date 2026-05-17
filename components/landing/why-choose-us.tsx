"use client";

import { motion } from "framer-motion";
import Image from "next/image";

const features = [
  {
    title: "Secure & Verified",
    description:
      "Your funds are safely held in escrow, with verified campaigns and creators you can trust.",
    icon: "secure",
  },
  {
    title: "Shariah-Compliant",
    description:
      "Fully aligned with Islamic finance principles and ethical funding standards.",
    icon: "shariah",
  },
  {
    title: "Local & CIS Payments",
    description: "Pay easily via Payme, Click, Uzcard, Humo, Kaspi, and MIR.",
    icon: "payments",
  },
  {
    title: "Multi-language",
    description:
      "Available in Uzbek, Russian, and English for wider accessibility.",
    icon: "language",
  },
  {
    title: "For All Projects",
    description:
      "Open to startups, SMEs, and social impact projects of all sizes.",
    icon: "projects",
  },
] as const;

const iconMap = {
  secure: "/images/security.png",
  shariah: "/images/handshake.png",
  payments: "/images/card.png",
  language: "/images/languages.png",
  projects: "/images/rocket.png",
};

export default function WhyChooseUs() {
  return (
    <section className="py-20 md:py-32 bg-[var(--background)]">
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
              <span className="text-sm md:text-base font-bold text-[var(--foreground)] uppercase tracking-wide">
                Why Choose Us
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
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[var(--foreground)] leading-tight text-right">
                For Investors Seeking Secure, Transparent, And Consistent Growth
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
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-[var(--border)] hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[0].icon as keyof typeof iconMap]}
                    alt={features[0].title}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] mb-4">
                    {features[0].title}
                  </h3>
                  <p className="text-base md:text-lg text-[var(--muted)] leading-relaxed">
                    {features[0].description}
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
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-[var(--border)] hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[1].icon as keyof typeof iconMap]}
                    alt={features[1].title}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] mb-4">
                    {features[1].title}
                  </h3>
                  <p className="text-base md:text-lg text-[var(--muted)] leading-relaxed">
                    {features[1].description}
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
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-[var(--border)] hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[2].icon as keyof typeof iconMap]}
                    alt={features[2].title}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] mb-4">
                    {features[2].title}
                  </h3>
                  <p className="text-base md:text-lg text-[var(--muted)] leading-relaxed">
                    {features[2].description}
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
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-[var(--border)] hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[3].icon as keyof typeof iconMap]}
                    alt={features[3].title}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] mb-4">
                    {features[3].title}
                  </h3>
                  <p className="text-base md:text-lg text-[var(--muted)] leading-relaxed">
                    {features[3].description}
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
              <div className="h-full bg-[var(--surface)] rounded-xl p-6 md:p-8 shadow-sm border border-[var(--border)] hover:shadow-md transition-shadow flex flex-col">
                <div className="w-48 h-48 md:w-56 md:h-56 mb-6 flex items-center justify-center mx-auto relative">
                  <Image
                    src={iconMap[features[4].icon as keyof typeof iconMap]}
                    alt={features[4].title}
                    width={480}
                    height={480}
                    className="object-contain"
                  />
                </div>
                <div className="text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] mb-4">
                    {features[4].title}
                  </h3>
                  <p className="text-base md:text-lg text-[var(--muted)] leading-relaxed">
                    {features[4].description}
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
