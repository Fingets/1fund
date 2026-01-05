/**
 * Startup Information Form Component
 * Form for editing startup/company information
 */

"use client";

import { motion } from "framer-motion";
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Startup Information
      </h2>
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <Input
            label="Company Name"
            value={startupInfo.companyName}
            onChange={(value) =>
              onStartupInfoChange({ ...startupInfo, companyName: value })
            }
          />
          <Input
            label="Website"
            type="url"
            value={startupInfo.website}
            onChange={(value) =>
              onStartupInfoChange({ ...startupInfo, website: value })
            }
            placeholder="https://example.com"
          />
          <Input
            label="Industry"
            value={startupInfo.industry}
            onChange={(value) =>
              onStartupInfoChange({ ...startupInfo, industry: value })
            }
            placeholder="e.g., Clean Energy, Healthcare"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
            Company Description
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
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm focus:border-[var(--accent)] focus:outline-none resize-none"
            placeholder="Describe your startup..."
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] shadow-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
