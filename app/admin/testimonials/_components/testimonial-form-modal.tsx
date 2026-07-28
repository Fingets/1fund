/**
 * Testimonial Form Modal
 * Create/edit form for a curated landing testimonial. Number fields are kept
 * as raw strings and parsed on save (empty → null); avatar_url is deliberately
 * absent (the app renders InitialAvatar, no placeholder photos).
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Modal from "@/components/ui/modal";
import ActionButton from "@/components/ui/action-button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import type { TestimonialInput } from "@/services/admin-campaigns-service";
import type {
  TestimonialFormValues,
  TestimonialRow,
} from "../_types/admin-testimonials.types";

interface TestimonialFormModalProps {
  /** Row being edited, or null when creating. */
  row: TestimonialRow | null;
  onClose: () => void;
  /** Resolves true on success — the modal closes only then. */
  onSave: (input: TestimonialInput, id?: string) => Promise<boolean>;
}

const EMPTY_FORM: TestimonialFormValues = {
  name: "",
  role: "Supporter",
  location: "",
  projectSupported: "",
  feedback: "",
  pledgeAmount: "",
  rewardTier: "",
  fundsRaised: "",
  sortOrder: "0",
  published: true,
};

function fromRow(row: TestimonialRow): TestimonialFormValues {
  return {
    name: row.name,
    role: row.role,
    location: row.location ?? "",
    projectSupported: row.project_supported,
    feedback: row.feedback,
    pledgeAmount: row.pledge_amount != null ? String(row.pledge_amount) : "",
    rewardTier: row.reward_tier ?? "",
    fundsRaised: row.funds_raised != null ? String(row.funds_raised) : "",
    sortOrder: String(row.sort_order),
    published: row.published,
  };
}

/** Empty → null; anything unparsable also becomes null (validated upstream). */
function toNumberOrNull(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/**
 * Mounted only while open (the parent renders it conditionally, keyed by the
 * edit target) — state initializes fresh from `row` on every mount, so no
 * re-arm effect is needed.
 */
export function TestimonialFormModal({
  row,
  onClose,
  onSave,
}: TestimonialFormModalProps) {
  const t = useTranslations("adminTestimonials.form");
  const [values, setValues] = useState<TestimonialFormValues>(() =>
    row ? fromRow(row) : EMPTY_FORM,
  );
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof TestimonialFormValues>(
    key: K,
    value: TestimonialFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const missing = (v: string) => submitted && !v.trim();

  const handleSave = async () => {
    setSubmitted(true);
    if (
      !values.name.trim() ||
      !values.projectSupported.trim() ||
      !values.feedback.trim()
    ) {
      return;
    }
    const input: TestimonialInput = {
      name: values.name.trim(),
      role: values.role,
      location: values.location.trim() || null,
      project_supported: values.projectSupported.trim(),
      feedback: values.feedback.trim(),
      pledge_amount: toNumberOrNull(values.pledgeAmount),
      reward_tier: values.rewardTier.trim() || null,
      funds_raised: toNumberOrNull(values.fundsRaised),
      sort_order: toNumberOrNull(values.sortOrder) ?? 0,
      published: values.published,
    };
    setSaving(true);
    const ok = await onSave(input, row?.id);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <Modal
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={row ? t("titleEdit") : t("titleCreate")}
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <ActionButton
            label={t("cancel")}
            variant="outline"
            onClick={onClose}
          />
          <ActionButton
            label={t("save")}
            onClick={handleSave}
            disabled={saving}
          />
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={t("name")}
          required
          value={values.name}
          onChange={(v) => set("name", v)}
          error={missing(values.name) ? t("validation") : undefined}
        />
        <Select
          label={t("role")}
          required
          value={values.role}
          onChange={(v) => set("role", v as TestimonialFormValues["role"])}
          options={[
            { value: "Supporter", label: t("roleSupporter") },
            { value: "Creator", label: t("roleCreator") },
          ]}
        />
        <Input
          label={t("project")}
          required
          value={values.projectSupported}
          onChange={(v) => set("projectSupported", v)}
          error={missing(values.projectSupported) ? t("validation") : undefined}
        />
        <Input
          label={t("location")}
          value={values.location}
          onChange={(v) => set("location", v)}
        />
        <div className="sm:col-span-2">
          <Textarea
            label={t("feedback")}
            required
            rows={4}
            value={values.feedback}
            onChange={(v) => set("feedback", v)}
            error={missing(values.feedback) ? t("validation") : undefined}
          />
        </div>
        <Input
          label={t("pledgeAmount")}
          type="number"
          value={values.pledgeAmount}
          onChange={(v) => set("pledgeAmount", v)}
          helperText={t("optionalUzs")}
        />
        <Input
          label={t("rewardTier")}
          value={values.rewardTier}
          onChange={(v) => set("rewardTier", v)}
        />
        <Input
          label={t("fundsRaised")}
          type="number"
          value={values.fundsRaised}
          onChange={(v) => set("fundsRaised", v)}
          helperText={t("optionalUzs")}
        />
        <Input
          label={t("sortOrder")}
          type="number"
          value={values.sortOrder}
          onChange={(v) => set("sortOrder", v)}
        />
        <label className="flex items-center gap-2 sm:col-span-2">
          <input
            type="checkbox"
            checked={values.published}
            onChange={(e) => set("published", e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          <span className="text-sm text-foreground">{t("published")}</span>
        </label>
      </div>
    </Modal>
  );
}
