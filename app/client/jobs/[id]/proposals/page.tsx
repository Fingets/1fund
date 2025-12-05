"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";
import DataEmpty from "@/components/ui/data-empty";

// Mock proposals data - replace with actual API call
const mockProposals = [
  {
    id: "1",
    freelancerName: "John Doe",
    freelancerRating: 4.8,
    freelancerAvatar: null,
    coverLetter: "I have extensive experience building e-commerce platforms with React and Node.js. I've completed similar projects and can deliver high-quality results within your budget.",
    proposedRate: "$6,500",
    deliveryEstimate: "2-3 months",
    submittedDate: "2024-01-22",
    status: "Pending",
  },
  {
    id: "2",
    freelancerName: "Jane Smith",
    freelancerRating: 4.9,
    freelancerAvatar: null,
    coverLetter: "I'm a full-stack developer with 5+ years of experience. I've built multiple e-commerce solutions and understand the requirements well.",
    proposedRate: "$7,000",
    deliveryEstimate: "3-4 months",
    submittedDate: "2024-01-21",
    status: "Pending",
  },
  {
    id: "3",
    freelancerName: "Mike Chen",
    freelancerRating: 4.7,
    freelancerAvatar: null,
    coverLetter: "I specialize in React and TypeScript development. I can help you build a scalable e-commerce platform that meets all your requirements.",
    proposedRate: "$5,500",
    deliveryEstimate: "2-3 months",
    submittedDate: "2024-01-20",
    status: "Pending",
  },
];

const sortOptions = [
  { value: "newest", label: "Newest First" },
  { value: "lowest", label: "Lowest Rate" },
  { value: "highest", label: "Highest Rate" },
  { value: "experience", label: "Most Experienced" },
];

export default function ProposalsPage() {
  const params = useParams();
  const jobId = params.id as string;
  const [proposals, setProposals] = useState(mockProposals);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    // Load proposals for this job - replace with actual API call
    // fetchProposals(jobId).then(setProposals);
  }, [jobId]);

  const handleAccept = (proposalId: string) => {
    // Navigate to hire page
    window.location.href = `/client/proposals/${proposalId}/hire`;
  };

  const handleReject = (proposalId: string) => {
    if (confirm("Are you sure you want to reject this proposal?")) {
      // Handle reject API call
      console.log("Rejecting proposal", proposalId);
      setProposals((prev) =>
        prev.filter((p) => p.id !== proposalId)
      );
    }
  };

  const sortedProposals = [...proposals].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.submittedDate).getTime() - new Date(a.submittedDate).getTime();
      case "lowest":
        return parseFloat(a.proposedRate.replace(/[^0-9.]/g, "")) - parseFloat(b.proposedRate.replace(/[^0-9.]/g, ""));
      case "highest":
        return parseFloat(b.proposedRate.replace(/[^0-9.]/g, "")) - parseFloat(a.proposedRate.replace(/[^0-9.]/g, ""));
      case "experience":
        return b.freelancerRating - a.freelancerRating;
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Proposals</h1>
          <p className="text-[var(--foreground)]/70 mt-1">
            Review and manage proposals for this job
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Proposals List */}
      {sortedProposals.length === 0 ? (
        <DataEmpty
          title="No proposals yet"
          description="Proposals will appear here when freelancers apply to your job"
          icon="empty"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {sortedProposals.map((proposal) => (
            <div
              key={proposal.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm hover:border-[var(--accent)]/50 transition-colors"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                {/* Freelancer Info */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="h-16 w-16 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                    {proposal.freelancerAvatar ? (
                      <img
                        src={proposal.freelancerAvatar}
                        alt={proposal.freelancerName}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <Icon name="users" size={32} className="text-[var(--accent)]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold">
                        {proposal.freelancerName}
                      </h3>
                      <div className="flex items-center gap-1">
                        <Icon name="check" size={16} className="text-yellow-500" />
                        <span className="text-sm font-medium">
                          {proposal.freelancerRating}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--foreground)]/70 mb-3 line-clamp-2">
                      {proposal.coverLetter}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--accent)]">
                          {proposal.proposedRate}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon name="calendar" size={16} className="text-[var(--muted)]" />
                        <span className="text-[var(--foreground)]/70">
                          {proposal.deliveryEstimate}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon name="calendar" size={16} className="text-[var(--muted)]" />
                        <span className="text-[var(--foreground)]/70">
                          Submitted: {new Date(proposal.submittedDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 md:flex-row">
                  <Link href={`/client/proposals/${proposal.id}`}>
                    <ActionButton
                      label="View Proposal"
                      variant="outline"
                      icon="eye"
                    />
                  </Link>
                  <ActionButton
                    label="Accept"
                    variant="primary"
                    icon="check"
                    onClick={() => handleAccept(proposal.id)}
                  />
                  <ActionButton
                    label="Reject"
                    variant="outline"
                    icon="minus"
                    onClick={() => handleReject(proposal.id)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

