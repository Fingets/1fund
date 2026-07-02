/**
 * Project video field for the create wizard (step 2) and the edit form:
 * paste a link (YouTube/Vimeo/direct file) OR upload a video file.
 *
 * The two modes are mutually exclusive — switching back to the link tab
 * discards a picked file, and a picked file takes precedence on submit (the
 * owning hook uploads it and overwrites videoURL with the file's public URL).
 * File validation (type/size) lives in the owning hook via validateVideoFile
 * so both forms toast identical errors.
 */

"use client";

import { useRef, useState } from "react";
import { Play, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/utils/class-names";
import { Input } from "@/components/ui/form-controls";
import {
  MAX_VIDEO_MB,
  VIDEO_FILE_ACCEPT,
} from "@/services/campaign-video-service";

interface VideoInputProps {
  url: string;
  onUrlChange: (value: string) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

export function VideoInput({
  url,
  onUrlChange,
  file,
  onFileChange,
  disabled,
}: VideoInputProps) {
  const t = useTranslations("founderProjects.create.step2.video");
  // Derive the initial tab from a held file: the create wizard unmounts this
  // component between steps while the file lives on in the owning hook — a
  // remount must land on the tab that shows it, never hide it behind "link".
  const [mode, setMode] = useState<"link" | "file">(file ? "file" : "link");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectMode = (next: "link" | "file") => {
    if (next === "link" && file) onFileChange(null);
    setMode(next);
  };

  const tabClass = (active: boolean) =>
    cn(
      "rounded-xl border px-4 py-2 text-sm font-medium transition-colors",
      active
        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-foreground"
        : "border-border text-muted hover:border-[var(--accent)]/50",
      disabled && "opacity-50 cursor-not-allowed",
    );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">
          {t("label")}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => selectMode("link")}
            disabled={disabled}
            className={tabClass(mode === "link")}
          >
            {t("modeLink")}
          </button>
          <button
            type="button"
            onClick={() => selectMode("file")}
            disabled={disabled}
            className={tabClass(mode === "file")}
          >
            {t("modeUpload")}
          </button>
        </div>
      </div>

      {mode === "link" ? (
        <Input
          type="url"
          value={url}
          onChange={onUrlChange}
          disabled={disabled}
          placeholder="https://www.youtube.com/watch?v=..."
          helperText={t("linkHint")}
        />
      ) : (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept={VIDEO_FILE_ACCEPT}
            className="hidden"
            disabled={disabled}
            onChange={(e) => {
              onFileChange(e.target.files?.[0] ?? null);
              // Allow re-picking the same file after a validation error.
              e.target.value = "";
            }}
          />
          {file ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
              <Play size={18} className="shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {file.name}
                </p>
                <p className="text-xs text-muted">
                  {t("fileSize", {
                    size: (file.size / (1024 * 1024)).toFixed(1),
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onFileChange(null)}
                disabled={disabled}
                aria-label={t("removeFile")}
                className="text-muted hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className="w-full rounded-xl border-2 border-dashed border-border bg-background px-4 py-8 text-center hover:border-[var(--accent)] transition-colors disabled:opacity-50"
            >
              <Upload size={32} className="mx-auto mb-2 text-muted" />
              <p className="text-sm text-muted">{t("chooseFile")}</p>
              <p className="text-xs text-muted mt-1">
                {t("fileHint", { limit: MAX_VIDEO_MB })}
              </p>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
