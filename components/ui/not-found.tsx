"use client";

export default function NotFound() {
  return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="text-center">
        <div className="text-2xl font-semibold">Page Not Found</div>
        <div className="mt-2 text-[var(--foreground)]/70">
          The page you’re looking for doesn’t exist.
        </div>
      </div>
    </div>
  );
}
