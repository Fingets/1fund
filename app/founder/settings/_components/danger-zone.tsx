/**
 * Danger Zone Component
 * Section for dangerous actions like account deletion
 */

"use client";

interface DangerZoneProps {
  onDeleteClick: () => void;
}

export function DangerZone({ onDeleteClick }: DangerZoneProps) {
  return (
    <div className="rounded-2xl border border-red-200 bg-[var(--surface)] p-6 shadow-sm">
      <h2 className="text-xl font-bold text-red-600 mb-4">
        Danger Zone
      </h2>
      <p className="text-sm text-[var(--muted)] mb-4">
        Once you delete your account, there is no going back. Please be certain.
      </p>
      <button
        type="button"
        onClick={onDeleteClick}
        className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
      >
        Delete Account
      </button>
    </div>
  );
}
