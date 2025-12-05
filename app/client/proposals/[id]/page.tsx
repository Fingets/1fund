"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";

// Mock proposal data - replace with actual API call
const mockProposal = {
  id: "1",
  jobId: "1",
  jobTitle: "E-commerce Platform Developer",
  freelancerName: "John Doe",
  freelancerRating: 4.8,
  freelancerAvatar: null,
  freelancerBio:
    "Experienced full-stack developer with 5+ years of experience building web applications.",
  freelancerLocation: "San Francisco, CA",
  freelancerJoined: "2020-01-15",
  coverLetter: `I have extensive experience building e-commerce platforms with React and Node.js. I've completed similar projects and can deliver high-quality results within your budget.

My approach includes:
• Clean, maintainable code following best practices
• Responsive design that works on all devices
• Integration with payment gateways
• Admin dashboard for managing products and orders
• SEO optimization

I'm available to start immediately and can commit 40+ hours per week to this project. I'm also open to regular check-ins and updates throughout the development process.`,
  proposedRate: "$6,500",
  deliveryEstimate: "2-3 months",
  submittedDate: "2024-01-22",
  status: "Pending",
  attachments: [] as string[],
};

export default function ProposalDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const proposalId = params.id as string;
  const [proposal, setProposal] = useState(mockProposal);

  useEffect(() => {
    // Load proposal data - replace with actual API call
    // fetchProposal(proposalId).then(setProposal);
  }, [proposalId]);

  const handleHire = () => {
    router.push(`/client/proposals/${proposalId}/hire`);
  };

  const handleReject = () => {
    if (confirm("Are you sure you want to reject this proposal?")) {
      // Handle reject API call
      console.log("Rejecting proposal", proposalId);
      router.push(`/client/jobs/${proposal.jobId}/proposals`);
    }
  };

  const handleMessage = () => {
    router.push(`/client/messages?freelancer=${proposal.freelancerName}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Proposal Details</h1>
          <p className="text-[var(--foreground)]/70 mt-1">
            Review this proposal from {proposal.freelancerName}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Cover Letter */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Cover Letter</h2>
            <div className="prose prose-sm max-w-none text-[var(--foreground)]/80 whitespace-pre-wrap">
              {proposal.coverLetter}
            </div>
          </div>

          {/* Attachments */}
          {proposal.attachments.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4">Attachments</h2>
              <div className="space-y-2">
                {proposal.attachments.map((attachment, index) => (
                  <a
                    key={index}
                    href={attachment}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-[var(--accent)] hover:underline"
                  >
                    <Icon name="dashboard" size={16} />
                    <span>Attachment {index + 1}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Freelancer Profile Preview */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-16 w-16 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                {proposal.freelancerAvatar ? (
                  <img
                    src={proposal.freelancerAvatar}
                    alt={proposal.freelancerName}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <Icon
                    name="users"
                    size={32}
                    className="text-[var(--accent)]"
                  />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  {proposal.freelancerName}
                </h3>
                <div className="flex items-center gap-1">
                  <Icon name="check" size={16} className="text-yellow-500" />
                  <span className="text-sm font-medium">
                    {proposal.freelancerRating} Rating
                  </span>
                </div>
              </div>
            </div>
            <p className="text-sm text-[var(--foreground)]/70 mb-4">
              {proposal.freelancerBio}
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Icon
                  name="dashboard"
                  size={16}
                  className="text-[var(--muted)]"
                />
                <span className="text-[var(--foreground)]/70">
                  {proposal.freelancerLocation}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Icon
                  name="calendar"
                  size={16}
                  className="text-[var(--muted)]"
                />
                <span className="text-[var(--foreground)]/70">
                  Joined{" "}
                  {new Date(proposal.freelancerJoined).toLocaleDateString()}
                </span>
              </div>
            </div>
            <Link
              href={`/freelancer/${proposal.freelancerName}`}
              className="mt-4 block"
            >
              <ActionButton
                label="View Full Profile"
                variant="outline"
                className="w-full"
                icon="eye"
              />
            </Link>
          </div>

          {/* Proposal Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Proposal Information</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Proposed Rate
                </label>
                <div className="mt-1 text-base font-semibold text-[var(--accent)]">
                  {proposal.proposedRate}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Delivery Estimate
                </label>
                <div className="mt-1 text-base">
                  {proposal.deliveryEstimate}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Submitted
                </label>
                <div className="mt-1 text-base">
                  {new Date(proposal.submittedDate).toLocaleDateString()}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Status
                </label>
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-medium text-yellow-600 dark:text-yellow-400">
                    {proposal.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Actions</h3>
            <div className="space-y-2">
              <ActionButton
                label="Hire This Freelancer"
                variant="primary"
                className="w-full"
                icon="check"
                onClick={handleHire}
              />

              <ActionButton
                label="Reject Proposal"
                variant="outline"
                className="w-full"
                icon="minus"
                onClick={handleReject}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
