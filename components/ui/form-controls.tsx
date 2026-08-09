"use client";
import { ReactNode, useId } from "react";
import { cn } from "@/utils/class-names";

/**
 * Shared form controls with programmatic label/error association: every
 * control gets a stable useId-generated id (callers may override via `id`),
 * its label points at it with htmlFor, and error/helper text is exposed via
 * aria-describedby + aria-invalid so screen readers announce field names and
 * failure context (launch checklist §10).
 */

type BaseProps = {
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Optional stable control id; auto-generated when omitted */
  id?: string;
  /** Optional form-field name, forwarded to the native control */
  name?: string;
};

type InputProps = BaseProps & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  maxLength?: number;
};

export function Input({
  label,
  helperText,
  error,
  required,
  className,
  id,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled,
  leading,
  trailing,
  maxLength,
}: InputProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const descriptionId = `${controlId}-description`;
  const describedBy = error || helperText ? descriptionId : undefined;

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label htmlFor={controlId} className="text-sm font-medium">
          {label}
          {required ? <span className="text-red-600">*</span> : null}
        </label>
      )}
      <div
        className={cn(
          "flex items-center gap-2 rounded-2xl border bg-background/60",
          "border-border focus-within:border-[var(--accent)]/50",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        {leading && <div className="pl-3 text-foreground/70">{leading}</div>}
        <input
          id={controlId}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          type={type}
          disabled={disabled}
          maxLength={maxLength}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="flex-1 bg-transparent px-4 py-2.5 outline-none"
        />
        {trailing && <div className="pr-3 text-foreground/70">{trailing}</div>}
      </div>
      {error ? (
        <div id={descriptionId} className="text-xs text-red-600">
          {error}
        </div>
      ) : helperText ? (
        <div id={descriptionId} className="text-xs text-foreground/60">
          {helperText}
        </div>
      ) : null}
    </div>
  );
}

type Option = { label: string; value: string };

type SelectProps = BaseProps & {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
};

export function Select({
  label,
  helperText,
  error,
  required,
  className,
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: SelectProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const descriptionId = `${controlId}-description`;
  const describedBy = error || helperText ? descriptionId : undefined;

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label htmlFor={controlId} className="text-sm font-medium">
          {label}
          {required ? <span className="text-red-600">*</span> : null}
        </label>
      )}
      <div className="relative">
        <select
          id={controlId}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full appearance-none rounded-2xl border bg-background/60 px-4 py-2.5 pr-10 outline-none",
            "border-border focus:border-[var(--accent)]/50",
            disabled && "opacity-50 cursor-not-allowed",
          )}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-foreground/60">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </div>
      {error ? (
        <div id={descriptionId} className="text-xs text-red-600">
          {error}
        </div>
      ) : helperText ? (
        <div id={descriptionId} className="text-xs text-foreground/60">
          {helperText}
        </div>
      ) : null}
    </div>
  );
}

type TextareaProps = BaseProps & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
};

export function Textarea({
  label,
  helperText,
  error,
  required,
  className,
  id,
  name,
  value,
  onChange,
  placeholder,
  rows = 4,
  disabled,
}: TextareaProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const descriptionId = `${controlId}-description`;
  const describedBy = error || helperText ? descriptionId : undefined;

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label htmlFor={controlId} className="text-sm font-medium">
          {label}
          {required ? <span className="text-red-600">*</span> : null}
        </label>
      )}
      <textarea
        id={controlId}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full rounded-2xl border bg-background/60 px-4 py-2.5 outline-none resize-y",
          "border-border focus:border-[var(--accent)]/50",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      />
      {error ? (
        <div id={descriptionId} className="text-xs text-red-600">
          {error}
        </div>
      ) : helperText ? (
        <div id={descriptionId} className="text-xs text-foreground/60">
          {helperText}
        </div>
      ) : null}
    </div>
  );
}

export type { Option };
