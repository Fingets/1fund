/**
 * Preferences Tab Content Component
 * Placeholder for future preferences
 */

"use client";

import { motion } from "framer-motion";

export function PreferencesTabContent() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
        Preferences
      </h2>
      <p className="text-sm text-[var(--muted)]">
        Additional preferences coming soon. This is a mock demo.
      </p>
    </motion.div>
  );
}
