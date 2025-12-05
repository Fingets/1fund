"use client";

import { useState } from "react";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock data - replace with actual API calls
const mockJobs = [
  {
    id: "1",
    title: "E-commerce Platform Developer",
    category: "Web Development",
    status: "Open",
    postedDate: "2024-01-15",
    proposalCount: 12,
    budget: "$5,000 - $8,000",
    description:
      "Looking for an experienced developer to build a modern e-commerce platform...",
  },
  {
    id: "2",
    title: "UI/UX Designer Needed",
    category: "Design",
    status: "Open",
    postedDate: "2024-01-18",
    proposalCount: 8,
    budget: "$2,000 - $4,000",
    description:
      "We need a talented designer to create beautiful user interfaces...",
  },
  {
    id: "3",
    title: "Content Writer",
    category: "Writing",
    status: "Closed",
    postedDate: "2024-01-20",
    proposalCount: 5,
    budget: "$500 - $1,000",
    description:
      "Looking for a skilled content writer for blog posts and articles...",
  },
  {
    id: "4",
    title: "Mobile App Developer",
    category: "Mobile Development",
    status: "In Progress",
    postedDate: "2024-01-10",
    proposalCount: 15,
    budget: "$10,000 - $15,000",
    description:
      "Need an experienced mobile developer for iOS and Android app...",
  },
];

const categories = [
  "All",
  "Web Development",
  "Design",
  "Writing",
  "Mobile Development",
];
const statuses = ["All", "Open", "Closed", "In Progress"];

export default function ClientJobsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredJobs = mockJobs.filter((job) => {
    const matchesCategory =
      selectedCategory === "All" || job.category === selectedCategory;
    const matchesStatus =
      selectedStatus === "All" || job.status === selectedStatus;
    const matchesSearch =
      searchQuery === "" ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Open":
        return "bg-green-500/20 text-green-600 dark:text-green-400";
      case "Closed":
        return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
      case "In Progress":
        return "bg-blue-500/20 text-blue-600 dark:text-blue-400";
      default:
        return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Jobs</h1>
          <p className="text-[var(--foreground)]/70 mt-1">
            Manage your job postings and find talented freelancers
          </p>
        </div>
        <Link href="/client/jobs/create">
          <ActionButton label="Post a Job" variant="primary" icon="edit" />
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          {/* Search */}
          <div className="flex-1 relative">
            <Icon
              name="search"
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="All">Category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="All">Status</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      {filteredJobs.length === 0 ? (
        <DataEmpty
          title="No jobs found"
          description={
            searchQuery ||
            selectedCategory !== "All" ||
            selectedStatus !== "All"
              ? "Try adjusting your filters"
              : "Post your first job to get started"
          }
          icon="empty"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:border-[var(--accent)]/50 transition-colors"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-2">
                        {job.title}
                      </h3>
                      <p className="text-sm text-[var(--foreground)]/70 mb-4 line-clamp-2">
                        {job.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Icon
                            name="calendar"
                            size={16}
                            className="text-[var(--muted)]"
                          />
                          <span className="text-[var(--foreground)]/70">
                            Posted:{" "}
                            {new Date(job.postedDate).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Icon
                            name="users"
                            size={16}
                            className="text-[var(--muted)]"
                          />
                          <span className="text-[var(--foreground)]/70">
                            {job.proposalCount} proposals
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[var(--foreground)]/70">
                            {job.budget}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                            job.status
                          )}`}
                        >
                          {job.status}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-medium text-[var(--accent)]">
                          {job.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 md:flex-row md:items-start">
                  <Link href={`/client/jobs/${job.id}`}>
                    <ActionButton
                      label="View Job"
                      variant="outline"
                      icon="eye"
                    />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
