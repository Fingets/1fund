"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function StartCampaignCTA() {
  return (
    <section className="py-20 md:py-32 bg-[var(--background)]">
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-3xl p-8 md:p-12 lg:p-16 text-center"
        >
          {/* Label */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="w-1.5 h-1.5 bg-[var(--foreground)] rounded-full"></span>
            <span className="text-base md:text-lg font-semibold text-[var(--foreground)]">
              For creators
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[var(--foreground)] leading-tight mb-6 max-w-3xl mx-auto">
            Have a product idea? Fund it with 1Fund.
          </h2>

          <p className="text-base md:text-lg text-[var(--muted)] leading-relaxed max-w-2xl mx-auto mb-10">
            Set a funding goal, build reward tiers, and pick a deadline. If your
            community backs you, you get funded — no loans, no equity given
            away. If the goal isn&apos;t reached, nobody pays anything.
          </p>

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-block"
          >
            <Link
              href="/register"
              className="relative inline-flex items-center gap-3 bg-[var(--foreground)] text-[var(--background)] px-10 py-4 text-sm font-normal hover:opacity-90 transition-opacity"
            >
              <span className="relative z-10">Start a Campaign</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative z-10"
              >
                <path
                  d="M6 12L10 8L6 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
