"use client";
import { ReactNode, useId, type HTMLInputAutoCompleteAttribute } from "react";
import { ChevronDown } from "lucide-react";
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
  autoComplete?: HTMLInputAutoCompleteAttribute;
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
  autoComplete,
}: InputProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const descriptionId = `${controlId}-description`;
  const describedBy = error || helperText ? descriptionId : undefined;

  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      {label && (
        <label htmlFor={controlId} className="text-sm font-medium">
          {label}
          {required ? <span className="text-red-600">*</span> : null}
        </label>
      )}
      <div
        className={cn(
          "input-frame flex min-h-12 items-center gap-2 rounded-control border bg-surface transition-colors",
          error
            ? "border-red-600 focus-within:border-red-600"
            : "border-border focus-within:border-foreground",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        {leading && (
          <div className="shrink-0 pl-3 text-foreground/70">{leading}</div>
        )}
        <input
          id={controlId}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          type={type}
          disabled={disabled}
          maxLength={maxLength}
          autoComplete={autoComplete}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 rounded-control bg-transparent px-3.5 py-3 text-base outline-none focus-visible:outline-none sm:text-sm"
        />
        {trailing && (
          <div className="shrink-0 pr-3 text-foreground/70">{trailing}</div>
        )}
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
    <div className={cn("min-w-0 space-y-1", className)}>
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
            "min-h-12 w-full appearance-none rounded-control border bg-surface px-3.5 py-3 pr-10 text-base outline-none sm:text-sm",
            error
              ? "border-red-600 focus:border-red-600"
              : "border-border focus:border-foreground",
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
          <ChevronDown size={16} aria-hidden="true" />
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
    <div className={cn("min-w-0 space-y-1", className)}>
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
          "w-full rounded-control border bg-surface px-3.5 py-3 text-base outline-none resize-y sm:text-sm",
          error
            ? "border-red-600 focus:border-red-600"
            : "border-border focus:border-foreground",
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
