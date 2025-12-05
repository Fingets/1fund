"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-[var(--background)] via-[var(--surface)] to-[var(--background)]">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-[var(--accent)]/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-[var(--accent)]/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -50, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 w-full">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-5xl mx-auto"
        >
          <motion.div
            variants={itemVariants as unknown as Variants}
            className="inline-block mb-6"
          >
            <span className="px-4 py-2 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-sm font-semibold border border-[var(--accent)]/20">
              🚀 Join 10,000+ Freelancers
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants as unknown as Variants}
            className="text-5xl md:text-7xl lg:text-8xl font-bold text-[var(--foreground)] mb-6 leading-tight"
          >
            Find work you{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/80 to-[var(--accent)] bg-clip-text text-transparent">
              love
            </span>
            .
            <br />
            Get hired by{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/80 to-[var(--accent)] bg-clip-text text-transparent">
              top clients
            </span>
            .
          </motion.h1>

          <motion.p
            variants={itemVariants as unknown as Variants}
            className="text-xl md:text-2xl text-[var(--muted)] mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Join a growing marketplace connecting skilled freelancers with real
            jobs. Build your career, showcase your skills, and grow your
            freelance business.
          </motion.p>

          <motion.div
            variants={itemVariants as unknown as Variants}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-[var(--accent-contrast)] px-10 py-4 text-lg font-semibold shadow-lg shadow-[var(--accent)]/30 hover:shadow-xl hover:shadow-[var(--accent)]/40 transition-all duration-300"
              >
                Find Work
                <motion.span
                  animate={{ x: [0, 5, 0] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  →
                </motion.span>
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--accent)] bg-transparent text-[var(--accent)] px-10 py-4 text-lg font-semibold hover:bg-[var(--accent)]/10 transition-all duration-300"
              >
                Hire Freelancers
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={itemVariants as unknown as Variants}
            className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto"
          >
            {[
              { value: "10K+", label: "Active Freelancers" },
              { value: "5K+", label: "Jobs Posted" },
              { value: "98%", label: "Success Rate" },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-[var(--accent)] mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-[var(--muted)]">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
