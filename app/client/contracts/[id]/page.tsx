"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";

// Mock contract data - replace with actual API call
const mockContract = {
  id: "1",
  jobTitle: "Website Redesign",
  jobId: "1",
  freelancerName: "Sarah Johnson",
  freelancerAvatar: null,
  freelancerRating: 4.8,
  freelancerBio:
    "Experienced UI/UX designer with 5+ years of experience creating modern, user-friendly websites.",
  status: "Active",
  budget: "$15,000",
  startDate: "2024-01-15",
  endDate: null,
  jobRequirements: `Complete redesign of the company website with modern UI/UX principles.

Requirements:
• Modern, responsive design that works on all devices
• Improved user experience and navigation
• Integration with existing CMS
• SEO optimization
• Performance optimization
• Accessibility compliance (WCAG 2.1 AA)

The project should be completed within 2-3 months with regular check-ins and milestone reviews.`,
  skills: ["UI/UX Design", "Figma", "React", "Responsive Design", "SEO"],
  proposal: {
    coverLetter: `I'm excited about the opportunity to redesign your website! With my extensive experience in modern web design, I can deliver a beautiful, functional website that meets all your requirements.

My approach includes:
• Comprehensive research and user analysis
• Modern, clean design that reflects your brand
• Responsive layouts for all devices
• Smooth animations and interactions
• SEO-friendly structure
• Fast loading times

I'm available to start immediately and can commit 30+ hours per week to this project. I'm also open to regular check-ins and updates throughout the design process.`,
    proposedRate: "$15,000",
    deliveryEstimate: "2-3 months",
    submittedDate: "2024-01-10",
  },
  attachments: [] as string[],
};

export default function ContractDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const contractId = params.id as string;
  const [contract, setContract] = useState(mockContract);

  useEffect(() => {
    // Load contract data - replace with actual API call
    // fetchContract(contractId).then(setContract);
  }, [contractId]);

  const handleMarkComplete = () => {
    if (confirm("Mark this contract as complete?")) {
      // Handle mark complete API call
      console.log("Marking contract as complete", contractId);
      router.push("/client/contracts");
    }
  };

  const handleCancel = () => {
    if (confirm("Are you sure you want to cancel this contract?")) {
      // Handle cancel API call
      console.log("Cancelling contract", contractId);
      router.push("/client/contracts");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-blue-500/20 text-blue-600 dark:text-blue-400";
      case "Completed":
        return "bg-green-500/20 text-green-600 dark:text-green-400";
      case "Cancelled":
        return "bg-red-500/20 text-red-600 dark:text-red-400";
      default:
        return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{contract.jobTitle}</h1>
          </div>
          <p className="text-[var(--foreground)]/70">
            Contract with {contract.freelancerName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/client/messages?contract=${contractId}&freelancer=${contract.freelancerName}`}
          >
            <ActionButton label="Go to Chat" variant="primary" icon="message" />
          </Link>
          {contract.status === "Active" && (
            <>
              <ActionButton
                label="Mark Complete"
                variant="primary"
                icon="check"
                onClick={handleMarkComplete}
              />
              <ActionButton
                label="Cancel"
                variant="outline"
                icon="minus"
                onClick={handleCancel}
              />
            </>
          )}
          {contract.status === "Completed" && (
            <ActionButton
              label="Reopen"
              variant="outline"
              icon="edit"
              onClick={() => {
                // Handle reopen
                console.log("Reopening contract", contractId);
              }}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Requirements */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Job Requirements</h2>
            <div className="prose prose-sm max-w-none text-[var(--foreground)]/80 whitespace-pre-wrap">
              {contract.jobRequirements}
            </div>
            {contract.skills && contract.skills.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {contract.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/10 px-3 py-1 text-sm font-medium text-[var(--accent)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Freelancer Proposal */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Freelancer Proposal</h2>
            <div className="prose prose-sm max-w-none text-[var(--foreground)]/80 whitespace-pre-wrap mb-4">
              {contract.proposal.coverLetter}
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--border)]">
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Proposed Rate
                </label>
                <div className="mt-1 text-base font-semibold text-[var(--accent)]">
                  {contract.proposal.proposedRate}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Delivery Estimate
                </label>
                <div className="mt-1 text-base">
                  {contract.proposal.deliveryEstimate}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Freelancer Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Freelancer</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="h-16 w-16 rounded-full bg-[var(--accent)]/20 flex items-center justify-center flex-shrink-0">
                {contract.freelancerAvatar ? (
                  <img
                    src={contract.freelancerAvatar}
                    alt={contract.freelancerName}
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
                <h4 className="font-semibold">{contract.freelancerName}</h4>
                <div className="flex items-center gap-1 mt-1">
                  <Icon name="check" size={16} className="text-yellow-500" />
                  <span className="text-sm font-medium">
                    {contract.freelancerRating} Rating
                  </span>
                </div>
                <Link
                  href={`/freelancer/${contract.freelancerName}`}
                  className="text-sm text-[var(--accent)] hover:underline mt-1 block"
                >
                  View Profile
                </Link>
              </div>
            </div>
            {contract.freelancerBio && (
              <p className="text-sm text-[var(--foreground)]/70 mt-4">
                {contract.freelancerBio}
              </p>
            )}
          </div>

          {/* Contract Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Contract Information</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Budget
                </label>
                <div className="mt-1 text-base font-semibold text-[var(--accent)]">
                  {contract.budget}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Start Date
                </label>
                <div className="mt-1 text-base">
                  {new Date(contract.startDate).toLocaleDateString()}
                </div>
              </div>
              {contract.endDate && (
                <div>
                  <label className="text-sm font-medium text-[var(--foreground)]/70">
                    End Date
                  </label>
                  <div className="mt-1 text-base">
                    {new Date(contract.endDate).toLocaleDateString()}
                  </div>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Status
                </label>
                <div className="mt-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                      contract.status
                    )}`}
                  >
                    {contract.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Attachments */}
          {contract.attachments.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
              <h3 className="text-lg font-semibold mb-4">Attachments</h3>
              <div className="space-y-2">
                {contract.attachments.map((attachment, index) => (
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
      </div>
    </div>
  );
}
