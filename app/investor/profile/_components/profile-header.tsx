/**
 * Investor Profile page header component
 */

interface ProfileHeaderProps {
  title?: string;
  description?: string;
}

export function ProfileHeader({
  title = "Profile",
  description = "Manage your personal information and verification status",
}: ProfileHeaderProps) {
  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-2">
        {title}
      </h1>
      <p className="text-[var(--muted)]">{description}</p>
    </div>
  );
}
