"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { Icon } from "@/utils/icon-mapping";

const categories = [
  {
    name: "Web Development",
    icon: "dashboard",
    count: 124,
    color: "from-blue-500/20 to-cyan-500/20",
  },
  {
    name: "Mobile Apps",
    icon: "dashboard",
    count: 89,
    color: "from-purple-500/20 to-pink-500/20",
  },
  {
    name: "UI/UX Design",
    icon: "dashboard",
    count: 156,
    color: "from-pink-500/20 to-rose-500/20",
  },
  {
    name: "Copywriting",
    icon: "dashboard",
    count: 78,
    color: "from-orange-500/20 to-amber-500/20",
  },
  {
    name: "Data Analyst",
    icon: "dashboard",
    count: 45,
    color: "from-green-500/20 to-emerald-500/20",
  },
  {
    name: "Virtual Assistant",
    icon: "dashboard",
    count: 92,
    color: "from-indigo-500/20 to-blue-500/20",
  },
  {
    name: "Graphic Design",
    icon: "dashboard",
    count: 134,
    color: "from-red-500/20 to-orange-500/20",
  },
  {
    name: "Marketing",
    icon: "dashboard",
    count: 167,
    color: "from-teal-500/20 to-cyan-500/20",
  },
  {
    name: "Video Editing",
    icon: "dashboard",
    count: 56,
    color: "from-violet-500/20 to-purple-500/20",
  },
  {
    name: "SEO Specialist",
    icon: "dashboard",
    count: 73,
    color: "from-yellow-500/20 to-orange-500/20",
  },
  {
    name: "Content Writing",
    icon: "dashboard",
    count: 98,
    color: "from-cyan-500/20 to-blue-500/20",
  },
  {
    name: "Project Management",
    icon: "dashboard",
    count: 61,
    color: "from-emerald-500/20 to-teal-500/20",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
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

export default function CategoriesGrid() {
  return (
    <section className="py-20 md:py-32 bg-[var(--background)] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-[var(--foreground)] mb-4">
            Explore{" "}
            <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/70 bg-clip-text text-transparent">
              Job Categories
            </span>
          </h2>
          <p className="text-lg md:text-xl text-[var(--muted)] max-w-2xl mx-auto">
            Discover opportunities across different fields and find the perfect
            match for your skills
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {categories.map((category) => (
            <motion.div
              key={category.name}
              variants={itemVariants as unknown as Variants}
            >
              <Link
                href={`/jobs?category=${encodeURIComponent(category.name)}`}
                className="group block"
              >
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  {/* Gradient background on hover */}
                  <motion.div
                    className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                  />

                  <div className="relative flex flex-col items-center text-center">
                    <motion.div
                      whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                      transition={{ duration: 0.5 }}
                      className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent)]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300"
                    >
                      <Icon
                        name={category.icon}
                        size={32}
                        className="text-[var(--accent)]"
                      />
                    </motion.div>
                    <h3 className="font-bold text-lg text-[var(--foreground)] mb-2 group-hover:text-[var(--accent)] transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm font-medium text-[var(--muted)]">
                      {category.count} jobs
                    </p>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
