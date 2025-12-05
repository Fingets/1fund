"use client";

import { motion, Variants } from "framer-motion";
import Icon from "@/components/ui/icon";

const features = [
  {
    title: "Verified clients",
    description: "All clients are verified to ensure quality opportunities",
    icon: "check",
    delay: 0,
  },
  {
    title: "Secure payments",
    description:
      "Your payments are protected with escrow and secure transactions",
    icon: "check",
    delay: 0.1,
  },
  {
    title: "Zero fake jobs",
    description: "We vet every job posting to ensure authenticity",
    icon: "check",
    delay: 0.2,
  },
  {
    title: "Smart matching",
    description: "Our algorithm matches you with the best opportunities",
    icon: "check",
    delay: 0.3,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function WhyChooseUs() {
  return (
    <section className="py-20 md:py-32 bg-[var(--background)] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/4 right-0 w-96 h-96 bg-[var(--accent)]/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, -30, 0],
          }}
          transition={{
            duration: 20,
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
            Why Choose{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/70 bg-clip-text text-transparent">
              Us
            </span>
          </h2>
          <p className="text-lg md:text-xl text-[var(--muted)] max-w-2xl mx-auto">
            Trusted by thousands of freelancers and clients worldwide
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants as unknown as Variants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative"
            >
              <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-lg hover:shadow-2xl transition-all duration-300 h-full overflow-hidden">
                {/* Gradient overlay on hover */}
                <motion.div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="relative">
                  <motion.div
                    whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                    className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/10 flex items-center justify-center mb-6 group-hover:from-[var(--accent)]/30 group-hover:to-[var(--accent)]/20 transition-all duration-300"
                  >
                    <Icon
                      name={feature.icon}
                      size={32}
                      className="text-[var(--accent)]"
                    />
                  </motion.div>
                  <h3 className="text-xl font-bold text-[var(--foreground)] mb-3 group-hover:text-[var(--accent)] transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
