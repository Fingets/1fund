"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/footer";

const features = [
  {
    icon: "users",
    title: "Access Top Talent",
    description:
      "Connect with skilled freelancers from around the world. Browse profiles, portfolios, and reviews to find the perfect match.",
  },
  {
    icon: "dashboard",
    title: "Post Jobs Easily",
    description:
      "Create detailed job postings in minutes. Set your budget, timeline, and requirements to attract the right candidates.",
  },
  {
    icon: "speech",
    title: "Manage Projects",
    description:
      "Communicate with freelancers, track progress, and manage payments all in one place. Streamline your workflow.",
  },
  {
    icon: "billing",
    title: "Secure Payments",
    description:
      "Safe and secure payment processing. Pay only when you're satisfied with the work delivered.",
  },
];

const benefits = [
  {
    title: "10,000+ Active Freelancers",
    description: "Access a large pool of talented professionals",
  },
  {
    title: "98% Success Rate",
    description: "Most projects are completed successfully",
  },
  {
    title: "24/7 Support",
    description: "Get help whenever you need it",
  },
  {
    title: "Flexible Pricing",
    description: "Choose between fixed-price or hourly projects",
  },
];

const steps = [
  {
    number: "1",
    title: "Post Your Job",
    description:
      "Create a detailed job posting describing your project, budget, and requirements.",
  },
  {
    number: "2",
    title: "Review Proposals",
    description:
      "Receive proposals from qualified freelancers. Review portfolios and ratings.",
  },
  {
    number: "3",
    title: "Hire the Best",
    description:
      "Select the freelancer that best matches your needs and start your project.",
  },
  {
    number: "4",
    title: "Get Work Done",
    description:
      "Collaborate with your freelancer, track progress, and receive quality work.",
  },
];

export default function HireTalentPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[var(--background)] via-[var(--surface)] to-[var(--background)]">
      <Navbar />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-[70vh] flex items-center overflow-hidden border-b border-[var(--border)] bg-gradient-to-br from-[var(--accent)]/10 via-[var(--surface)] to-[var(--accent)]/5">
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
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-4xl mx-auto"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="inline-block mb-6"
              >
                <span className="px-4 py-2 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] text-sm font-semibold border border-[var(--accent)]/20">
                  💼 Trusted by 5,000+ Clients
                </span>
              </motion.div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-[var(--foreground)] mb-6 leading-tight">
                Hire Top{" "}
                <span className="bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/80 to-[var(--accent)] bg-clip-text text-transparent">
                  Talent
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-[var(--muted)] mb-10 leading-relaxed max-w-2xl mx-auto">
                Find skilled freelancers for your projects. Post jobs, review
                proposals, and hire the best talent to bring your ideas to life.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register">
                  <ActionButton
                    label="Post a Job Free"
                    variant="primary"
                    icon="edit"
                  />
                </Link>
                <Link href="/login">
                  <ActionButton label="Sign In" variant="outline" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 border-b border-[var(--border)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
                Why Hire on 1Good?
              </h2>
              <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto">
                Everything you need to find and work with talented freelancers
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]/10 mb-4">
                    <Icon
                      name={feature.icon}
                      size={24}
                      className="text-[var(--accent)]"
                    />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)]">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 border-b border-[var(--border)] bg-gradient-to-br from-[var(--accent)]/5 via-[var(--surface)] to-[var(--accent)]/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
                How It Works
              </h2>
              <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto">
                Get started in just a few simple steps
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((step, index) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="relative"
                >
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-xl">
                        {step.number}
                      </div>
                      <h3 className="text-xl font-semibold">{step.title}</h3>
                    </div>
                    <p className="text-sm text-[var(--muted)]">
                      {step.description}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                      <span className="text-2xl text-[var(--muted)]">→</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16 border-b border-[var(--border)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
                Trusted by Thousands
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <h3 className="text-2xl font-bold text-[var(--accent)] mb-2">
                    {benefit.title.split(" ")[0]}
                  </h3>
                  <p className="text-sm text-[var(--muted)]">
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-to-br from-[var(--accent)]/10 via-[var(--surface)] to-[var(--accent)]/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
                Ready to Find Your Perfect Freelancer?
              </h2>
              <p className="text-lg text-[var(--muted)] mb-8">
                Join thousands of clients who are already finding great talent
                on 1Good. Post your first job for free.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register">
                  <ActionButton
                    label="Post a Job Free"
                    variant="primary"
                    icon="edit"
                  />
                </Link>
                <Link href="/login">
                  <ActionButton label="Sign In" variant="outline" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
