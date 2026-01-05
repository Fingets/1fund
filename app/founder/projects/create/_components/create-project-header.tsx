/**
 * Create Project Page Header Component
 */

export function CreateProjectHeader() {
  return (
    <div className="space-y-2">
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[var(--foreground)] leading-tight">
        Create New Project
      </h1>
      <p className="text-base md:text-lg text-[var(--muted)] max-w-3xl leading-relaxed">
        Share your startup vision and start raising funds from investors.
      </p>
    </div>
  );
}
