/**
 * Verification Tab Content Component
 * Contains ID and phone number verification forms
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import { Icon } from "@/utils/icon-mapping";
import { toast } from "sonner";

interface VerificationTabContentProps {
  loading?: boolean;
}

export function VerificationTabContent({
  loading: externalLoading,
}: VerificationTabContentProps) {
  const t = useTranslations("founderSettings.verification");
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
      toast.error(t("toasts.idNumberRequired"));
      return;
    }
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setVerificationStatus({ ...verificationStatus, id: "verified" });
      toast.success(t("toasts.idSubmitSuccess"));
    } catch (error) {
      toast.error(t("toasts.idSubmitError"));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) {
      toast.error(t("toasts.phoneRequired"));
      return;
    }
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setVerificationStatus({ ...verificationStatus, phone: "verified" });
      toast.success(t("toasts.phoneCodeSent"));
    } catch (error) {
      toast.error(t("toasts.phoneCodeError"));
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: "pending" | "verified" | "rejected") => {
    switch (status) {
      case "verified":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 text-accent">
            {t("status.verified")}
          </span>
        );
      case "rejected":
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-red-500/50 bg-red-500/10 text-red-600">
            {t("status.rejected")}
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 text-xs font-medium rounded-full border border-border bg-background text-muted">
            {t("status.pending")}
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
      <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">
              {t("identity.title")}
            </h2>
            <p className="text-sm text-muted">{t("identity.description")}</p>
          </div>
          {getStatusBadge(verificationStatus.id)}
        </div>

        <form onSubmit={handleVerifyID} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t("identity.idTypeLabel")}
            </label>
            <select
              value={idType}
              onChange={(e) => setIdType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
            >
              <option value="passport">
                {t("identity.idTypeOptions.passport")}
              </option>
              <option value="drivers-license">
                {t("identity.idTypeOptions.driversLicense")}
              </option>
              <option value="national-id">
                {t("identity.idTypeOptions.nationalId")}
              </option>
            </select>
          </div>

          <Input
            label={t("identity.idNumberLabel")}
            type="text"
            value={idNumber}
            onChange={setIdNumber}
            placeholder={t("identity.idNumberPlaceholder")}
            required
          />

          <div className="flex items-start gap-3 p-4 rounded-xl bg-background border border-border">
            <Icon
              name="info"
              size={20}
              className="text-accent flex-shrink-0 mt-0.5"
            />
            <div className="text-sm text-muted">
              <p className="font-medium text-foreground mb-1">
                {t("identity.infoTitle")}
              </p>
              <p>{t("identity.infoBody")}</p>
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
                ? t("identity.submitting")
                : verificationStatus.id === "verified"
                  ? t("status.verified")
                  : t("identity.submit")}
            </button>
          </div>
        </form>
      </div>

      {/* Phone Verification */}
      <div className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">
              {t("phone.title")}
            </h2>
            <p className="text-sm text-muted">{t("phone.description")}</p>
          </div>
          {getStatusBadge(verificationStatus.phone)}
        </div>

        <form onSubmit={handleVerifyPhone} className="space-y-4">
          <Input
            label={t("phone.label")}
            type="tel"
            value={phoneNumber}
            onChange={setPhoneNumber}
            placeholder={t("phone.placeholder")}
            required
          />

          <div className="flex items-start gap-3 p-4 rounded-xl bg-background border border-border">
            <Icon
              name="info"
              size={20}
              className="text-accent flex-shrink-0 mt-0.5"
            />
            <div className="text-sm text-muted">
              <p className="font-medium text-foreground mb-1">
                {t("phone.infoTitle")}
              </p>
              <p>{t("phone.infoBody")}</p>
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
                ? t("phone.submitting")
                : verificationStatus.phone === "verified"
                  ? t("status.verified")
                  : t("phone.submit")}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
