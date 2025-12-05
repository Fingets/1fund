"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import Link from "next/link";
import Icon from "@/components/ui/icon";
import { toast } from "sonner";

// Mock function to get proposal data
const getProposalById = (id: string) => {
  const proposals = [
    {
      id: "1",
      jobId: "1",
      jobTitle: "React Developer Needed for E-commerce Platform",
      clientName: "Tech Corp",
      status: "Pending",
      dateSubmitted: "2024-01-15",
      rateProposed: "$2,500",
      estimatedTime: "2-4 weeks",
      coverLetter: `I have extensive experience building e-commerce platforms with React and Node.js. I've completed similar projects and can deliver high-quality results within your budget.

My approach includes:
• Clean, maintainable code following best practices
• Responsive design that works on all devices
• Integration with payment gateways
• Admin dashboard for managing products and orders
• SEO optimization

I'm available to start immediately and can commit 40+ hours per week to this project. I'm also open to regular check-ins and updates throughout the development process.`,
    },
    {
      id: "2",
      jobId: "2",
      jobTitle: "UI/UX Designer for Mobile App",
      clientName: "StartupXYZ",
      status: "Accepted",
      dateSubmitted: "2024-01-10",
      rateProposed: "$2,000",
      estimatedTime: "1-2 months",
      coverLetter: `I'm a UI/UX designer with 5+ years of experience creating beautiful and functional mobile applications. I specialize in user-centered design and have worked with various startups.`,
    },
    {
      id: "3",
      jobId: "3",
      jobTitle: "Content Writer for Tech Blog",
      clientName: "Blog Inc",
      status: "Rejected",
      dateSubmitted: "2024-01-05",
      rateProposed: "$30/hr",
      estimatedTime: "Ongoing",
      coverLetter: `I'm a tech content writer with expertise in software development, AI, and web technologies. I can create engaging, SEO-optimized content for your blog.`,
    },
    {
      id: "4",
      jobId: "4",
      jobTitle: "Full Stack Developer - Long Term",
      clientName: "SaaS Company",
      status: "Pending",
      dateSubmitted: "2024-01-03",
      rateProposed: "$60/hr",
      estimatedTime: "3+ months",
      coverLetter: `I'm a full-stack developer looking for a long-term opportunity. I have experience with React, Node.js, Python, and various databases. I'm committed to delivering quality work and building lasting relationships with clients.`,
    },
  ];

  return proposals.find((p) => p.id === id) || proposals[0];
};

const statusColors = {
  Pending: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
  Accepted: "bg-green-500/20 text-green-600 dark:text-green-400",
  Rejected: "bg-red-500/20 text-red-600 dark:text-red-400",
};

export default function ProposalDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [proposal, setProposal] = useState(getProposalById(id));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load proposal data - replace with actual API call
    // fetchProposal(id).then(setProposal);
  }, [id]);

  const handleWithdraw = async () => {
    if (
      !confirm(
        "Are you sure you want to withdraw this proposal? This action cannot be undone."
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Proposal withdrawn successfully");
      router.push("/freelancer/proposals");
    } catch (error) {
      toast.error("Failed to withdraw proposal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!proposal) {
    return (
      <div className="space-y-6">
        <PageHeader title="Proposal Not Found" />
        <div className="text-center py-12">
          <p className="text-[var(--foreground)]/70">
            The proposal you're looking for doesn't exist.
          </p>
          <Link href="/freelancer/proposals" className="mt-4 inline-block">
            <ActionButton label="Back to Proposals" variant="outline" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Proposal Details"
        subtitle={`For: ${proposal.jobTitle}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Proposal Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <h2 className="text-xl font-semibold">Proposal Information</h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${statusColors[proposal.status as keyof typeof statusColors]}`}
              >
                {proposal.status}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Job Title
                </label>
                <div className="mt-1 text-base">{proposal.jobTitle}</div>
              </div>

              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Client
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <Icon
                    name="users"
                    size={16}
                    className="text-[var(--foreground)]/60"
                  />
                  <span className="text-base">{proposal.clientName}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-[var(--foreground)]/70">
                    Proposed Rate
                  </label>
                  <div className="mt-1 text-base font-semibold text-[var(--accent)]">
                    {proposal.rateProposed}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-[var(--foreground)]/70">
                    Estimated Time
                  </label>
                  <div className="mt-1 text-base">{proposal.estimatedTime}</div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Submitted Date
                </label>
                <div className="mt-1 text-base">{proposal.dateSubmitted}</div>
              </div>
            </div>
          </div>

          {/* Cover Letter */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Cover Letter</h2>
            <div className="prose prose-sm max-w-none text-[var(--foreground)]/80 whitespace-pre-wrap">
              {proposal.coverLetter}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Actions</h3>
            <div className="space-y-2">
              <Link
                href={`/freelancer/jobs/${proposal.jobId}`}
                className="block"
              >
                <ActionButton
                  label="View Job"
                  variant="outline"
                  className="w-full"
                  icon="eye"
                />
              </Link>
              {proposal.status === "Pending" && (
                <ActionButton
                  label="Withdraw Proposal"
                  variant="outline"
                  className="w-full border-red-500/50 bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:text-red-400"
                  icon="minus"
                  onClick={handleWithdraw}
                  disabled={loading}
                />
              )}
            </div>
          </div>

          {/* Status Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Status</h3>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-[var(--foreground)]/60">
                  Current Status
                </div>
                <div className="mt-1">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${statusColors[proposal.status as keyof typeof statusColors]}`}
                  >
                    {proposal.status}
                  </span>
                </div>
              </div>
              {proposal.status === "Pending" && (
                <div className="pt-3 border-t border-[var(--border)]">
                  <div className="flex items-start gap-2">
                    <Icon
                      name="dashboard"
                      size={16}
                      className="text-[var(--foreground)]/60 mt-0.5"
                    />
                    <div className="text-sm text-[var(--foreground)]/70">
                      Your proposal is currently under review by the client. You
                      can withdraw it at any time before it's accepted.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
