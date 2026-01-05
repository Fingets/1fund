/**
 * Dashboard page header component
 */

interface DashboardHeaderProps {
  title?: string;
  description?: string;
}

export function DashboardHeader({
  title = "Welcome back!",
  description = "Here's a comprehensive view of your startup projects, funding progress, and investor activity.",
}: DashboardHeaderProps) {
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
