"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/ui/page-header";
import ActionButton from "@/components/ui/action-button";
import { Input, Textarea, Select } from "@/components/ui/form-controls";
import { toast } from "sonner";

// Mock function to get job details
const getJobById = (id: string) => {
  return {
    id,
    title: "React Developer Needed for E-commerce Platform",
    budget: "$2,000 - $5,000",
    type: "Fixed",
  };
};

export default function SubmitProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const job = getJobById(id);

  const [coverLetter, setCoverLetter] = useState("");
  const [suggestedRate, setSuggestedRate] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("");
  const [loading, setLoading] = useState(false);

  const timeOptions = [
    { label: "Less than 1 week", value: "<1week" },
    { label: "1-2 weeks", value: "1-2weeks" },
    { label: "2-4 weeks", value: "2-4weeks" },
    { label: "1-2 months", value: "1-2months" },
    { label: "2-3 months", value: "2-3months" },
    { label: "More than 3 months", value: "3+months" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!coverLetter.trim() || !suggestedRate.trim() || !estimatedTime) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Proposal submitted successfully!");
      router.push("/proposals");
    } catch (error) {
      toast.error("Failed to submit proposal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Submit Proposal"
        subtitle={`Apply for: ${job.title}`}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="text-lg font-medium mb-4">Job Details</h2>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-[var(--foreground)]/60">Budget: </span>
              <span className="font-medium text-[var(--accent)]">
                {job.budget}
              </span>
            </div>
            <div>
              <span className="text-[var(--foreground)]/60">Type: </span>
              <span className="font-medium">{job.type}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <h2 className="text-lg font-medium mb-4">Proposal Details</h2>
          <div className="space-y-4">
            <Textarea
              label="Cover Letter"
              required
              value={coverLetter}
              onChange={setCoverLetter}
              placeholder="Introduce yourself and explain why you're the right fit for this job. Highlight your relevant experience and skills..."
              rows={8}
              helperText="Write a compelling cover letter that showcases your expertise and enthusiasm for this project."
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label={
                  job.type === "Fixed"
                    ? "Your Proposed Amount"
                    : "Your Hourly Rate"
                }
                required
                value={suggestedRate}
                onChange={setSuggestedRate}
                placeholder={job.type === "Fixed" ? "$2,500" : "$50/hr"}
                helperText={
                  job.type === "Fixed"
                    ? "Enter the total amount you propose for this project"
                    : "Enter your hourly rate"
                }
              />

              <Select
                label="Estimated Delivery Time"
                required
                value={estimatedTime}
                onChange={setEstimatedTime}
                options={timeOptions}
                placeholder="Select estimated time"
                helperText="How long will it take you to complete this project?"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium hover:bg-[var(--foreground)]/5"
          >
            Cancel
          </button>
          <ActionButton
            label="Submit Proposal"
            variant="primary"
            disabled={loading}
          />
        </div>
      </form>
    </div>
  );
}
