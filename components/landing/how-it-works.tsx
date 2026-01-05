"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const founderSteps = [
  {
    title: "Create a project",
    description: "Share your vision and funding goal",
    delay: 0,
  },
  {
    title: "Share your vision & funding goal",
    description: "Present your startup idea and investment needs",
    delay: 0.1,
  },
  {
    title: "Receive investments via secure escrow",
    description: "Get funded through our protected payment system",
    delay: 0.2,
  },
];

const investorSteps = [
  {
    title: "Browse startups",
    description: "Discover innovative projects seeking investment",
    delay: 0,
  },
  {
    title: "Invest in projects you like",
    description: "Choose startups that align with your interests",
    delay: 0.1,
  },
  {
    title: "Track your equity & returns",
    description: "Monitor your investments and growth in real-time",
    delay: 0.2,
  },
];

export default function HowItWorks() {
  const [activeTab, setActiveTab] = useState<"founder" | "investor">("founder");

  const steps = activeTab === "founder" ? founderSteps : investorSteps;

  return (
    <section
      id="how-it-works"
      className="py-20 md:py-32 bg-[var(--background)]"
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--foreground)] mb-4">
            How It Works
          </h2>
          <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto mb-12">
            The process is simple for both founders and investors
          </p>

          {/* Tab Switcher */}
          <div className="inline-flex border border-[var(--border)] bg-[var(--surface)]">
            <button
              onClick={() => setActiveTab("founder")}
              className={`px-8 py-3 text-sm font-normal transition-all ${
                activeTab === "founder"
                  ? "bg-[var(--foreground)] text-[var(--background)]"
                  : "text-[var(--foreground)] hover:bg-[var(--background)]"
              }`}
            >
              For Founders
            </button>
            <button
              onClick={() => setActiveTab("investor")}
              className={`px-8 py-3 text-sm font-normal transition-all border-l border-[var(--border)] ${
                activeTab === "investor"
                  ? "bg-[var(--foreground)] text-[var(--background)]"
                  : "text-[var(--foreground)] hover:bg-[var(--background)]"
              }`}
            >
              For Investors
            </button>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-12 md:gap-16">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                duration: 0.6,
                delay: step.delay,
              }}
              className="relative"
            >
              {/* Simple icon illustration */}
              <div className="mb-8">
                <svg
                  viewBox="0 0 100 100"
                  className="w-20 h-20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  />
                  <text
                    x="50"
                    y="60"
                    textAnchor="middle"
                    fontSize="32"
                    fill="currentColor"
                    className="font-bold"
                  >
                    {index + 1}
                  </text>
                </svg>
              </div>

              <h3 className="text-2xl font-bold text-[var(--foreground)] mb-4">
                {step.title}
              </h3>
              <p className="text-[var(--muted)] leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
