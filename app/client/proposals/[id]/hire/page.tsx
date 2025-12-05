"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ActionButton from "@/components/ui/action-button";
import Icon from "@/components/ui/icon";

// Mock proposal data - replace with actual API call
const mockProposal = {
  id: "1",
  jobId: "1",
  jobTitle: "E-commerce Platform Developer",
  freelancerName: "John Doe",
  proposedRate: "$6,500",
  deliveryEstimate: "2-3 months",
};

const paymentMethods = [
  { value: "credit_card", label: "Credit Card" },
  { value: "paypal", label: "PayPal" },
  { value: "bank_transfer", label: "Bank Transfer" },
];

export default function HirePage() {
  const params = useParams();
  const router = useRouter();
  const proposalId = params.id as string;
  const [proposal, setProposal] = useState(mockProposal);
  const [formData, setFormData] = useState({
    contractTitle: "",
    paymentMethod: "",
    totalBudget: "",
    milestone: "",
    contractStartDate: "",
  });

  useEffect(() => {
    // Load proposal data - replace with actual API call
    // fetchProposal(proposalId).then(setProposal);
    // Pre-fill contract title
    setFormData((prev) => ({
      ...prev,
      contractTitle: `${proposal.jobTitle} - ${proposal.freelancerName}`,
      totalBudget: proposal.proposedRate.replace(/[^0-9.]/g, ""),
      contractStartDate: new Date().toISOString().split("T")[0],
    }));
  }, [proposalId]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Validate required fields
    if (
      !formData.contractTitle ||
      !formData.paymentMethod ||
      !formData.totalBudget ||
      !formData.contractStartDate
    ) {
      alert("Please fill in all required fields");
      return;
    }

    // Here you would make an API call to create the contract
    console.log("Creating contract:", {
      proposalId,
      ...formData,
    });

    // Redirect to contract details page (contract ID would come from API response)
    const contractId = "new-contract-id"; // Replace with actual contract ID
    router.push(`/client/contracts/${contractId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Hire Freelancer</h1>
        <p className="text-[var(--foreground)]/70 mt-1">
          Create a contract with {proposal.freelancerName}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-6">Contract Details</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Contract Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.contractTitle}
                  onChange={(e) =>
                    handleInputChange("contractTitle", e.target.value)
                  }
                  placeholder="e.g., E-commerce Platform Development"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Payment Method <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) =>
                    handleInputChange("paymentMethod", e.target.value)
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="">Select payment method</option>
                  {paymentMethods.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[var(--muted)] mt-1">
                  Note: Payment processing is mocked for MVP
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Total Budget <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
                    $
                  </span>
                  <input
                    type="number"
                    value={formData.totalBudget}
                    onChange={(e) =>
                      handleInputChange("totalBudget", e.target.value)
                    }
                    placeholder="6500"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-8 pr-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Milestones (Optional)
                </label>
                <textarea
                  value={formData.milestone}
                  onChange={(e) =>
                    handleInputChange("milestone", e.target.value)
                  }
                  placeholder="Describe project milestones and payment schedule (optional for MVP)"
                  rows={4}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
                />
                <p className="text-xs text-[var(--muted)] mt-1">
                  Milestone-based payments can be added in future updates
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Contract Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.contractStartDate}
                  onChange={(e) =>
                    handleInputChange("contractStartDate", e.target.value)
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <ActionButton
                  label="Cancel"
                  variant="outline"
                  onClick={() => router.back()}
                />
                <ActionButton
                  label="Create Contract"
                  variant="primary"
                  onClick={handleSubmit}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Proposal Summary */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Proposal Summary</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Job Title
                </label>
                <div className="mt-1 text-base">{proposal.jobTitle}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-[var(--foreground)]/70">
                  Freelancer
                </label>
                <div className="mt-1 text-base">{proposal.freelancerName}</div>
              </div>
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
                <div className="mt-1 text-base">{proposal.deliveryEstimate}</div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <Icon name="dashboard" size={20} className="text-[var(--accent)] flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold mb-1">About Contracts</h4>
                <p className="text-xs text-[var(--foreground)]/70">
                  Once you create a contract, you'll be able to communicate with the freelancer, track progress, and manage payments all in one place.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

