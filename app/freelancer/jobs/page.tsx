"use client";

import { useState } from "react";
import ActionButton from "@/components/ui/action-button";
import { Input, Select } from "@/components/ui/form-controls";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import PageHeader from "@/components/ui/page-header";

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
];

const categories = [
  { label: "All Categories", value: "" },
  { label: "Web Development", value: "Web Development" },
  { label: "Design", value: "Design" },
  { label: "Writing", value: "Writing" },
  { label: "Marketing", value: "Marketing" },
  { label: "Data Science", value: "Data Science" },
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

export default function JobsPage() {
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
    // Budget filtering would need more complex logic in real implementation
    const matchesBudget = !selectedBudget; // Simplified for MVP

    return matchesSearch && matchesCategory && matchesType && matchesBudget;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Find Work"
        subtitle="Discover opportunities that match your skills"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        {/* Filters Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sticky top-24">
            <h2 className="font-semibold mb-4">Filters</h2>

            {/* Results Count and Sort */}
            <div className="mb-4 pb-4 border-b border-[var(--border)]">
              <div className="text-sm text-[var(--foreground)]/70 mb-3">
                {filteredJobs.length}{" "}
                {filteredJobs.length === 1 ? "job" : "jobs"} found
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium">Sort by</label>
                <select className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm outline-none">
                  <option>Newest</option>
                  <option>Best Match</option>
                  <option>Budget: High to Low</option>
                  <option>Budget: Low to High</option>
                </select>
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
              <label className="block text-sm font-medium mb-2">Category</label>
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
              <label className="block text-sm font-medium mb-2">Job Type</label>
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
          </div>
        </aside>

        {/* Job List */}
        <div className="space-y-4">
          {/* Job Cards */}
          {filteredJobs.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
              <Icon
                name="empty"
                size={48}
                className="mx-auto mb-4 text-[var(--foreground)]/40"
              />
              <div className="text-lg font-medium mb-2">No jobs found</div>
              <div className="text-sm text-[var(--foreground)]/70">
                Try adjusting your filters to see more results.
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:border-[var(--accent)]/50 hover:shadow-md transition-all cursor-pointer"
                >
                  <Link href={`/freelancer/jobs/${job.id}`}>
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold mb-2 hover:text-[var(--accent)] transition-colors">
                            {job.title}
                          </h3>
                          <p className="text-sm text-[var(--foreground)]/70 line-clamp-2">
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
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {job.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--foreground)]/80"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </div>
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
    </div>
  );
}
