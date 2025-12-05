"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import { Input, Select } from "@/components/ui/form-controls";
import Icon from "@/components/ui/icon";
import Navbar from "@/components/landing/navbar";
import Footer from "@/components/landing/footer";

// Mock data - replace with actual API calls
const mockJobs = [
  {
    id: "1",
    title: "React Developer Needed for E-commerce Platform",
    description:
      "We are looking for an experienced React developer to help build a modern e-commerce platform. The project involves working with React, TypeScript, and Next.js.",
    clientName: "Tech Corp",
    budget: "$2,000 - $5,000",
    category: "Web Development",
    skills: ["React", "TypeScript", "Next.js"],
    type: "Fixed",
    postedDate: "2024-01-15",
  },
  {
    id: "2",
    title: "UI/UX Designer for Mobile App",
    description:
      "Seeking a talented UI/UX designer to create beautiful and intuitive designs for our mobile application. Experience with Figma and design systems required.",
    clientName: "StartupXYZ",
    budget: "$1,500 - $3,000",
    category: "Design",
    skills: ["Figma", "UI/UX", "Design"],
    type: "Fixed",
    postedDate: "2024-01-14",
  },
  {
    id: "3",
    title: "Full Stack Developer - Long Term",
    description:
      "Looking for a full-stack developer for a long-term project. You'll be working on building and maintaining a SaaS platform using Node.js, React, and MongoDB.",
    clientName: "SaaS Company",
    budget: "$50 - $75/hr",
    category: "Web Development",
    skills: ["Node.js", "React", "MongoDB"],
    type: "Hourly",
    postedDate: "2024-01-13",
  },
  {
    id: "4",
    title: "Content Writer for Tech Blog",
    description:
      "We need a skilled content writer to create engaging articles for our tech blog. Topics include web development, programming, and technology trends.",
    clientName: "Blog Inc",
    budget: "$30 - $50/hr",
    category: "Writing",
    skills: ["Content Writing", "SEO", "Technical Writing"],
    type: "Hourly",
    postedDate: "2024-01-12",
  },
  {
    id: "5",
    title: "WordPress Developer",
    description:
      "Seeking a WordPress developer to customize and maintain our website. Experience with custom themes and plugins required.",
    clientName: "Small Business",
    budget: "$1,000 - $2,000",
    category: "Web Development",
    skills: ["WordPress", "PHP", "CSS"],
    type: "Fixed",
    postedDate: "2024-01-11",
  },
  {
    id: "6",
    title: "Mobile App Developer (iOS & Android)",
    description:
      "Looking for an experienced mobile developer to build a cross-platform mobile application using React Native or Flutter.",
    clientName: "Mobile Startup",
    budget: "$5,000 - $10,000",
    category: "Mobile Development",
    skills: ["React Native", "Flutter", "Mobile Development"],
    type: "Fixed",
    postedDate: "2024-01-10",
  },
];

const categories = [
  { label: "All Categories", value: "" },
  { label: "Web Development", value: "Web Development" },
  { label: "Design", value: "Design" },
  { label: "Writing", value: "Writing" },
  { label: "Marketing", value: "Marketing" },
  { label: "Data Science", value: "Data Science" },
  { label: "Mobile Development", value: "Mobile Development" },
];

const budgetRanges = [
  { label: "Any Budget", value: "" },
  { label: "Under $1,000", value: "0-1000" },
  { label: "$1,000 - $5,000", value: "1000-5000" },
  { label: "$5,000 - $10,000", value: "5000-10000" },
  { label: "Over $10,000", value: "10000+" },
];

const jobTypes = [
  { label: "All Types", value: "" },
  { label: "Fixed Price", value: "Fixed" },
  { label: "Hourly", value: "Hourly" },
];

export default function FindWorkPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBudget, setSelectedBudget] = useState("");
  const [selectedType, setSelectedType] = useState("");

  const filteredJobs = mockJobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      !selectedCategory || job.category === selectedCategory;
    const matchesType = !selectedType || job.type === selectedType;
    const matchesBudget = !selectedBudget; // Simplified for MVP

    return matchesSearch && matchesCategory && matchesType && matchesBudget;
  });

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
                  🚀 Join 10,000+ Freelancers
                </span>
              </motion.div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-[var(--foreground)] mb-6 leading-tight">
                Find Work You{" "}
                <span className="bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/80 to-[var(--accent)] bg-clip-text text-transparent">
                  Love
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-[var(--muted)] mb-10 leading-relaxed max-w-2xl mx-auto">
                Discover thousands of opportunities that match your skills. Join
                thousands of freelancers already finding work on 1Good.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register">
                  <ActionButton label="Get Started Free" variant="primary" />
                </Link>
                <Link href="/login">
                  <ActionButton label="Sign In" variant="outline" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Jobs Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
            {/* Filters Sidebar */}
            <aside className="space-y-4">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sticky top-24">
                <h2 className="font-semibold mb-4">Filters</h2>

                {/* Results Count */}
                <div className="mb-4 pb-4 border-b border-[var(--border)]">
                  <div className="text-sm text-[var(--foreground)]/70">
                    {filteredJobs.length}{" "}
                    {filteredJobs.length === 1 ? "job" : "jobs"} found
                  </div>
                </div>

                {/* Search */}
                <div className="mb-4">
                  <Input
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search jobs..."
                    leading={<Icon name="search" size={16} />}
                  />
                </div>

                {/* Category Filter */}
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Category
                  </label>
                  <Select
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    options={categories}
                    placeholder="All Categories"
                  />
                </div>

                {/* Budget Range */}
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Budget Range
                  </label>
                  <Select
                    value={selectedBudget}
                    onChange={setSelectedBudget}
                    options={budgetRanges}
                    placeholder="Any Budget"
                  />
                </div>

                {/* Job Type */}
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Job Type
                  </label>
                  <Select
                    value={selectedType}
                    onChange={setSelectedType}
                    options={jobTypes}
                    placeholder="All Types"
                  />
                </div>

                {/* Clear Filters */}
                {(selectedCategory ||
                  selectedBudget ||
                  selectedType ||
                  searchQuery) && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("");
                      setSelectedBudget("");
                      setSelectedType("");
                    }}
                    className="w-full text-sm text-[var(--accent)] hover:underline"
                  >
                    Clear all filters
                  </button>
                )}

                {/* CTA for non-logged in users */}
                <div className="mt-6 pt-6 border-t border-[var(--border)]">
                  <p className="text-xs text-[var(--muted)] mb-3">
                    Sign up to apply for jobs
                  </p>
                  <Link href="/register">
                    <ActionButton
                      label="Create Account"
                      variant="primary"
                      className="w-full"
                    />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Job List */}
            <div className="space-y-4">
              {filteredJobs.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
                  <Icon
                    name="empty"
                    size={48}
                    className="mx-auto mb-4 text-[var(--foreground)]/40"
                  />
                  <div className="text-lg font-medium mb-2">No jobs found</div>
                  <div className="text-sm text-[var(--foreground)]/70 mb-6">
                    Try adjusting your filters to see more results.
                  </div>
                  <Link href="/register">
                    <ActionButton
                      label="Sign Up to See More Jobs"
                      variant="primary"
                    />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredJobs.map((job, index) => (
                    <Link key={job.id} href="/register">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:border-[var(--accent)]/50 hover:shadow-md transition-all cursor-pointer group"
                      >
                        <div className="flex flex-col gap-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h3 className="text-xl font-semibold mb-2 group-hover:text-[var(--accent)] transition-colors">
                                {job.title}
                              </h3>
                              <p className="text-sm text-[var(--foreground)]/70 line-clamp-2 mb-3">
                                {job.description}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-semibold text-[var(--accent)]">
                                {job.budget}
                              </div>
                              <div className="text-xs text-[var(--foreground)]/60 mt-1">
                                {job.type}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Icon
                                name="users"
                                size={16}
                                className="text-[var(--foreground)]/60"
                              />
                              <span className="text-[var(--foreground)]/70">
                                {job.clientName}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Icon
                                name="calendar"
                                size={16}
                                className="text-[var(--foreground)]/60"
                              />
                              <span className="text-[var(--foreground)]/60">
                                Posted {job.postedDate}
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--accent)]">
                              {job.category}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {job.skills.map((skill, skillIndex) => (
                              <span
                                key={skillIndex}
                                className="rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--foreground)]/80"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>

                          <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between">
                            <span className="text-xs text-[var(--muted)]">
                              Sign up to view details and apply
                            </span>
                            <Icon
                              name="eye"
                              size={16}
                              className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors"
                            />
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {filteredJobs.length > 0 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm hover:bg-[var(--foreground)]/5 transition-colors">
                    Previous
                  </button>
                  <span className="px-4 py-2 text-sm text-[var(--foreground)]/70">
                    Page 1 of 1
                  </span>
                  <button className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm hover:bg-[var(--foreground)]/5 transition-colors">
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="border-t border-[var(--border)] bg-gradient-to-br from-[var(--accent)]/10 via-[var(--surface)] to-[var(--accent)]/5 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
              Ready to Start Finding Work?
            </h2>
            <p className="text-lg text-[var(--muted)] mb-8">
              Join thousands of freelancers who are already finding great
              opportunities on 1Good.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <ActionButton label="Create Free Account" variant="primary" />
              </Link>
              <Link href="/login">
                <ActionButton label="Sign In" variant="outline" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
