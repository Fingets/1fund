/**
 * Startup Information Form Component
 * Form for editing startup/company information
 */

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/form-controls";
import type { StartupInfo } from "../_types/profile.types";

interface StartupInfoFormProps {
  startupInfo: StartupInfo;
  onStartupInfoChange: (info: StartupInfo) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  delay?: number;
}

export function StartupInfoForm({
  startupInfo,
  onStartupInfoChange,
  onSubmit,
  loading,
  delay = 0.1,
}: StartupInfoFormProps) {
  const t = useTranslations("founderMisc.profile.startupForm");
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-border bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">{t("title")}</h2>
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <Input
            label={t("companyNameLabel")}
            value={startupInfo.companyName}
            onChange={(value) =>
              onStartupInfoChange({ ...startupInfo, companyName: value })
            }
          />
          <Input
            label={t("websiteLabel")}
            type="url"
            value={startupInfo.website}
            onChange={(value) =>
              onStartupInfoChange({ ...startupInfo, website: value })
            }
            placeholder="https://example.com"
          />
          <Input
            label={t("industryLabel")}
            value={startupInfo.industry}
            onChange={(value) =>
              onStartupInfoChange({ ...startupInfo, industry: value })
            }
            placeholder={t("industryPlaceholder")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            {t("descriptionLabel")}
          </label>
          <textarea
            value={startupInfo.description}
            onChange={(e) =>
              onStartupInfoChange({
                ...startupInfo,
                description: e.target.value,
              })
            }
            rows={4}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
            placeholder={t("descriptionPlaceholder")}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {loading ? t("saving") : t("saveChanges")}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
