/**
 * Investors page header component
 */

interface InvestorsHeaderProps {
  title?: string;
  description?: string;
}

export function InvestorsHeader({
  title = "Investors",
  description = "Manage your investors and track ownership distribution across all projects.",
}: InvestorsHeaderProps) {
  return (
    <div className="space-y-2">
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[var(--foreground)] leading-tight">
        {title}
      </h1>
      <p className="text-base md:text-lg text-[var(--muted)] max-w-3xl leading-relaxed">
        {description}
      </p>
    </div>
  );
}
