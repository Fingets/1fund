/**
 * Toggle Switch Component
 * Reusable toggle switch for settings
 */

"use client";

interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label: string;
  description?: string;
}

export function ToggleSwitch({
  enabled,
  onChange,
  label,
  description,
}: ToggleSwitchProps) {
  return (
    <div className="flex items-start justify-between p-4 rounded-lg border border-[var(--border)] bg-[var(--background)]/50">
      <div className="flex-1">
        <div className="text-sm font-medium text-[var(--foreground)] mb-1">
          {label}
        </div>
        {description && (
          <div className="text-xs text-[var(--muted)]">{description}</div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? "bg-[var(--accent)]" : "bg-[var(--border)]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
