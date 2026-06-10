/**
 * Personal Information Form Component
 * Form for editing personal information
 */

"use client";

import { motion } from "framer-motion";
import { Input } from "@/components/ui/form-controls";
import { ProfilePictureUpload } from "./profile-picture-upload";
import type { PersonalInfo } from "../_types/profile.types";

interface PersonalInfoFormProps {
  personalInfo: PersonalInfo;
  onPersonalInfoChange: (info: PersonalInfo) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
}

export function PersonalInfoForm({
  personalInfo,
  onPersonalInfoChange,
  onSubmit,
  loading,
}: PersonalInfoFormProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Personal Information
      </h2>
      <form onSubmit={onSubmit} className="space-y-6">
        {/* Profile Picture */}
        <ProfilePictureUpload profilePicture={personalInfo.profilePicture} />

        <div className="grid md:grid-cols-2 gap-6">
          <Input
            label="Full Name"
            value={personalInfo.name}
            onChange={(value) =>
              onPersonalInfoChange({ ...personalInfo, name: value })
            }
            required
          />
          <Input
            label="Email"
            type="email"
            value={personalInfo.email}
            onChange={(value) =>
              onPersonalInfoChange({ ...personalInfo, email: value })
            }
            required
          />
          <Input
            label="Phone Number"
            value={personalInfo.phone}
            onChange={(value) =>
              onPersonalInfoChange({ ...personalInfo, phone: value })
            }
            placeholder="+1 (555) 123-4567"
          />
          <Input
            label="Location"
            value={personalInfo.location}
            onChange={(value) =>
              onPersonalInfoChange({ ...personalInfo, location: value })
            }
            placeholder="City, State"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
            Bio
          </label>
          <textarea
            value={personalInfo.bio}
            onChange={(e) =>
              onPersonalInfoChange({ ...personalInfo, bio: e.target.value })
            }
            rows={4}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm outline-none focus:border-[var(--foreground)] transition-colors resize-none"
            placeholder="Tell us about yourself..."
          />
        </div>

        <div className="flex items-center justify-end gap-4 pt-4 border-t border-[var(--border)]">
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
