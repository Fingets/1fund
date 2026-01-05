/**
 * Verification Tab Content Component
 * Contains ID and phone number verification forms
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/form-controls";
import { Icon } from "@/utils/icon-mapping";
import { toast } from "sonner";

interface VerificationTabContentProps {
  loading?: boolean;
}

export function VerificationTabContent({
  loading: externalLoading,
}: VerificationTabContentProps) {
  const [loading, setLoading] = useState(false);
  const [idNumber, setIdNumber] = useState("");
  const [idType, setIdType] = useState("passport");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<{
    id: "pending" | "verified" | "rejected";
    phone: "pending" | "verified" | "rejected";
  }>({
    id: "pending",
    phone: "pending",
  });

  const handleVerifyID = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idNumber) {
      toast.error("Please enter your ID number");
      return;
    }
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setVerificationStatus({ ...verificationStatus, id: "verified" });
      toast.success("ID verification submitted successfully");
    } catch (error) {
      toast.error("Failed to submit ID verification");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) {
      toast.error("Please enter your phone number");
      return;
    }
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setVerificationStatus({ ...verificationStatus, phone: "verified" });
      toast.success("Phone verification code sent");
    } catch (error) {
      toast.error("Failed to send verification code");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: "pending" | "verified" | "rejected") => {
    switch (status) {
      case "verified":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]">
            Verified
          </span>
        );
      case "rejected":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400">
            Rejected
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
            Pending
          </span>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* ID Verification */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
              Identity Verification
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Verify your identity with a government-issued ID
            </p>
          </div>
          {getStatusBadge(verificationStatus.id)}
        </div>

        <form onSubmit={handleVerifyID} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
              ID Type
            </label>
            <select
              value={idType}
              onChange={(e) => setIdType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
            >
              <option value="passport">Passport</option>
              <option value="drivers-license">Driver's License</option>
              <option value="national-id">National ID</option>
            </select>
          </div>

          <Input
            label="ID Number"
            type="text"
            value={idNumber}
            onChange={setIdNumber}
            placeholder="Enter your ID number"
            required
          />

          <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
            <Icon
              name="info"
              size={20}
              className="text-[var(--accent)] flex-shrink-0 mt-0.5"
            />
            <div className="text-sm text-[var(--muted)]">
              <p className="font-medium text-[var(--foreground)] mb-1">
                Why we need this
              </p>
              <p>
                Identity verification is required for compliance and security
                purposes. Your information is encrypted and securely stored.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                loading ||
                externalLoading ||
                verificationStatus.id === "verified"
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "Submitting..."
                : verificationStatus.id === "verified"
                  ? "Verified"
                  : "Submit Verification"}
            </button>
          </div>
        </form>
      </div>

      {/* Phone Verification */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-[var(--foreground)] mb-1">
              Phone Number Verification
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Verify your phone number to receive important updates
            </p>
          </div>
          {getStatusBadge(verificationStatus.phone)}
        </div>

        <form onSubmit={handleVerifyPhone} className="space-y-4">
          <Input
            label="Phone Number"
            type="tel"
            value={phoneNumber}
            onChange={setPhoneNumber}
            placeholder="+1 (555) 123-4567"
            required
          />

          <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
            <Icon
              name="info"
              size={20}
              className="text-[var(--accent)] flex-shrink-0 mt-0.5"
            />
            <div className="text-sm text-[var(--muted)]">
              <p className="font-medium text-[var(--foreground)] mb-1">
                Verification Process
              </p>
              <p>
                We'll send a verification code to your phone number via SMS.
                Enter the code to complete verification.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                loading ||
                externalLoading ||
                verificationStatus.phone === "verified"
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "Sending..."
                : verificationStatus.phone === "verified"
                  ? "Verified"
                  : "Send Verification Code"}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
