"use client";

import { use } from "react";
import ActionButton from "@/components/ui/action-button";
import Link from "next/link";
import Icon from "@/components/ui/icon";

// Mock data - replace with actual API calls
const getJobById = (id: string) => {
  const jobs: Record<string, any> = {
    "1": {
      id: "1",
      title: "React Developer Needed for E-commerce Platform",
      description: `We are looking for an experienced React developer to help build a modern e-commerce platform. 

The project involves:
- Building responsive user interfaces with React and TypeScript
- Integrating with REST APIs
- Implementing state management with Redux or Context API
- Working with Next.js for server-side rendering
- Collaborating with our design team to implement pixel-perfect designs

Requirements:
- 3+ years of experience with React
- Strong TypeScript skills
- Experience with Next.js
- Familiarity with modern CSS frameworks (Tailwind CSS preferred)
- Good understanding of RESTful APIs
- Experience with Git version control

This is a fixed-price project with an estimated timeline of 6-8 weeks.`,
      clientName: "Tech Corp",
      clientRating: 4.8,
      clientReviews: 24,
      budget: "$2,000 - $5,000",
      category: "Web Development",
      skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "REST APIs"],
      type: "Fixed",
      experienceLevel: "Intermediate",
      proposalsCount: 12,
      postedDate: "2024-01-15",
      hasApplied: false,
      proposalStatus: null,
    },
    "2": {
      id: "2",
      title: "UI/UX Designer for Mobile App",
      description: `Seeking a talented UI/UX designer to create beautiful and intuitive designs for our mobile application.

Responsibilities:
- Create wireframes and high-fidelity mockups
- Design user flows and interactions
- Collaborate with developers to ensure design implementation
- Conduct user research and usability testing
- Maintain and update design system

Requirements:
- 2+ years of UI/UX design experience
- Proficiency in Figma
- Strong portfolio showcasing mobile app designs
- Understanding of iOS and Android design guidelines
- Experience with prototyping tools`,
      clientName: "StartupXYZ",
      clientRating: 4.5,
      clientReviews: 15,
      budget: "$1,500 - $3,000",
      category: "Design",
      skills: ["Figma", "UI/UX", "Design", "Prototyping"],
      type: "Fixed",
      experienceLevel: "Entry",
      proposalsCount: 8,
      postedDate: "2024-01-14",
      hasApplied: true,
      proposalStatus: "Pending",
    },
  };
  return jobs[id] || jobs["1"];
};

export default function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const job = getJobById(id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
        <p className="text-[var(--foreground)]/70">
          Posted by {job.clientName} • {job.postedDate}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Description */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium">Job Description</h2>
            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--foreground)]/80">
              {job.description}
            </div>
          </div>

          {/* Required Skills */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium">Required Skills</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {job.skills.map((skill: string, index: number) => (
                <span
                  key={index}
                  className="rounded-full bg-[var(--accent)]/10 px-4 py-2 text-sm font-medium text-[var(--foreground)]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Job Details */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium">Job Details</h2>
            <div className="mt-4 space-y-4">
              <div>
                <div className="text-xs text-[var(--foreground)]/60">Budget</div>
                <div className="mt-1 text-lg font-semibold text-[var(--accent)]">
                  {job.budget}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--foreground)]/60">
                  Job Type
                </div>
                <div className="mt-1 text-sm font-medium">
                  <span className="rounded-full bg-[var(--accent)]/10 px-3 py-1">
                    {job.type}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--foreground)]/60">
                  Experience Level
                </div>
                <div className="mt-1 text-sm font-medium">
                  {job.experienceLevel}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--foreground)]/60">
                  Proposals
                </div>
                <div className="mt-1 text-sm font-medium">
                  {job.proposalsCount} proposals
                </div>
              </div>
            </div>
          </div>

          {/* Client Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 className="text-lg font-medium">Client Information</h2>
            <div className="mt-4 space-y-3">
              <div>
                <div className="font-medium">{job.clientName}</div>
                {job.clientRating && (
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Icon
                          key={i}
                          name="check"
                          size={14}
                          className={
                            i < Math.floor(job.clientRating)
                              ? "text-yellow-500"
                              : "text-[var(--foreground)]/20"
                          }
                        />
                      ))}
                    </div>
                    <span className="text-sm text-[var(--foreground)]/70">
                      {job.clientRating} ({job.clientReviews} reviews)
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div>
            {job.hasApplied ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
                <div className="text-center">
                  <div className="text-sm font-medium">Proposal Status</div>
                  <div className="mt-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
                        job.proposalStatus === "Accepted"
                          ? "bg-green-500/20 text-green-600 dark:text-green-400"
                          : job.proposalStatus === "Rejected"
                            ? "bg-red-500/20 text-red-600 dark:text-red-400"
                            : "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                      }`}
                    >
                      {job.proposalStatus}
                    </span>
                  </div>
                  <Link href="/freelancer/proposals" className="mt-4 block">
                    <ActionButton
                      label="View Proposal"
                      variant="outline"
                      className="w-full"
                    />
                  </Link>
                </div>
              </div>
            ) : (
              <Link href={`/freelancer/jobs/${job.id}/proposal`} className="block">
                <ActionButton
                  label="Submit Proposal"
                  variant="primary"
                  className="w-full"
                  icon="check"
                />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

