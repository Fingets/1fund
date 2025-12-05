"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";

// Mock job data - replace with actual API call
const mockJob = {
  id: "1",
  title: "E-commerce Platform Developer",
  category: "Web Development",
  skills: ["React", "Node.js", "TypeScript", "MongoDB"],
  budget: "$5,000 - $8,000",
  budgetType: "fixed",
  postedDate: "2024-01-15",
  status: "Open",
  proposalCount: 12,
  description: `We are looking for an experienced full-stack developer to build a modern e-commerce platform. The ideal candidate should have:

• Strong experience with React and Node.js
• Knowledge of TypeScript
• Experience with MongoDB or similar databases
• Understanding of RESTful APIs
• Ability to work independently and meet deadlines

This is a fixed-price project with a budget of $5,000 - $8,000. The project should be completed within 3-6 months.`,
  experienceLevel: "Expert",
  deadline: "2024-03-15",
  duration: "3-6 months",
};

export default function JobDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;
  const [job, setJob] = useState(mockJob);

  useEffect(() => {
    // Load job data - replace with actual API call
    // fetchJob(jobId).then(setJob);
  }, [jobId]);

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

  const handleCloseJob = () => {
    if (confirm("Are you sure you want to close this job?")) {
      // Handle close job API call
      console.log("Closing job", jobId);
      router.push("/client/jobs");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{job.title}</h1>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                job.status
              )}`}
            >
              {job.status}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--foreground)]/70">
            <div className="flex items-center gap-2">
              <Icon name="calendar" size={16} />
              <span>
                Posted: {new Date(job.postedDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Icon name="users" size={16} />
              <span>{job.proposalCount} proposals</span>
            </div>
            <div className="flex items-center gap-2">
              <span>{job.budget}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Job Description</h2>
            <div className="prose prose-sm max-w-none text-[var(--foreground)]/80 whitespace-pre-wrap">
              {job.description}
            </div>
          </div>

          {/* Skills */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-sm font-medium text-[var(--accent)]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Job Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Job Information</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Category
                </label>
                <div className="mt-1 text-base">{job.category}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Budget
                </label>
                <div className="mt-1 text-base font-semibold text-[var(--accent)]">
                  {job.budget}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Experience Level
                </label>
                <div className="mt-1 text-base">{job.experienceLevel}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Duration
                </label>
                <div className="mt-1 text-base">{job.duration}</div>
              </div>
              {job.deadline && (
                <div>
                  <label className="text-sm font-medium text-[var(--foreground)]/70">
                    Deadline
                  </label>
                  <div className="mt-1 text-base">
                    {new Date(job.deadline).toLocaleDateString()}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Link href={`/client/jobs/${jobId}/proposals`} className="block">
                <ActionButton
                  label="View All Proposals"
                  variant="primary"
                  className="w-full"
                  icon="users"
                />
              </Link>
              <Link href={`/client/jobs/${jobId}/edit`} className="block">
                <ActionButton
                  label="Edit Job Details"
                  variant="outline"
                  className="w-full"
                  icon="edit"
                />
              </Link>
              {job.status === "Open" && (
                <ActionButton
                  label="Close Job"
                  variant="outline"
                  className="w-full"
                  icon="minus"
                  onClick={handleCloseJob}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
