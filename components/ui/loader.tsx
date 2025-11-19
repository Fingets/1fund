"use client";

type Props = {
  size?: number;
};

export default function Loader({ size = 24 }: Props) {
  const s = `${size}px`;
  return (
    <div
      className="inline-block animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--foreground)]"
      style={{ width: s, height: s }}
      aria-label="Loading"
    />
  );
}
