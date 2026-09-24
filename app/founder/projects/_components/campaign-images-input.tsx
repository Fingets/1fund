/**
 * Project gallery field for the create wizard (step 2) and the edit form:
 * upload up to MAX_CAMPAIGN_IMAGES photos to the campaign-images Storage
 * bucket. The owning hook uploads on selection and holds the public URLs in
 * formData.images (persisted to campaigns.image_urls); file validation
 * (type/size) also lives there so both forms toast identical errors.
 */

"use client";

import { useRef } from "react";
import { Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  IMAGE_FILE_ACCEPT,
  MAX_CAMPAIGN_IMAGES,
  MAX_IMAGE_MB,
} from "@/services/image-upload-service";

interface CampaignImagesInputProps {
  images: string[];
  uploading: boolean;
  disabled?: boolean;
  onFilesSelected: (files: FileList | null) => void;
  onRemove: (index: number) => void;
}

export function CampaignImagesInput({
  images,
  uploading,
  disabled,
  onFilesSelected,
  onRemove,
}: CampaignImagesInputProps) {
  const t = useTranslations("founderProjects.create.step2.images");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const full = images.length >= MAX_CAMPAIGN_IMAGES;
  const blocked = disabled || uploading;

  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-2">
        {t("label")}
      </label>
      <p className="mb-3 text-xs text-muted">{t("coverHint")}</p>

      {images.length > 0 && (
        <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {images.map((src, i) => (
            <div key={src} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- Storage public URL preview; next/image needs a host allowlist */}
              <img
                src={src}
                alt={t("previewAlt", { index: i + 1 })}
                className="aspect-square w-full rounded-xl border border-border object-cover"
              />
              <button
                type="button"
                onClick={() => onRemove(i)}
                disabled={blocked}
                aria-label={t("removeImage")}
                className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 text-muted shadow-sm hover:text-foreground transition-colors disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_FILE_ACCEPT}
        multiple
        className="hidden"
        disabled={blocked || full}
        onChange={(e) => {
          onFilesSelected(e.target.files);
          // Allow re-picking the same file after a validation error.
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={blocked || full}
        className="w-full rounded-xl border-2 border-dashed border-border bg-background px-4 py-8 text-center hover:border-[var(--accent)] transition-colors disabled:opacity-50"
      >
        <Upload size={32} className="mx-auto mb-2 text-muted" />
        <p className="text-sm text-muted">
          {uploading
            ? t("uploading")
            : full
              ? t("limitReachedHint", { limit: MAX_CAMPAIGN_IMAGES })
              : t("uploadButton")}
        </p>
        <p className="text-xs text-muted mt-1">
          {t("formatHint", { limit: MAX_IMAGE_MB, count: MAX_CAMPAIGN_IMAGES })}
        </p>
      </button>
    </div>
  );
}
