/**
 * Settings page header component
 */

interface SettingsHeaderProps {
  title?: string;
  description?: string;
}

export function SettingsHeader({
  title = "Settings",
  description = "Manage your account security and preferences",
}: SettingsHeaderProps) {
  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
        {title}
      </h1>
      <p className="text-[var(--muted)]">{description}</p>
    </div>
  );
}
