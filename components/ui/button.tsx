import { type ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/utils/class-names";

export function buttonClassName(
  variant: "primary" | "outline" | "soft" = "primary",
) {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-control border px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary" &&
      "border-foreground bg-foreground text-surface hover:bg-foreground/85",
    variant === "outline" &&
      "border-border bg-surface text-foreground hover:bg-background",
    variant === "soft" &&
      "border-transparent bg-background text-foreground hover:bg-border",
  );
}

export function Button({
  children,
  className,
  variant = "primary",
  busy = false,
  disabled,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "soft";
  busy?: boolean;
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn(buttonClassName(variant), className)}
    >
      {busy && (
        <LoaderCircle
          size={18}
          aria-hidden="true"
          className="animate-spin motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}
