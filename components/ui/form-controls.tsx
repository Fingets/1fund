"use client";
import { ReactNode } from "react";
import { cn } from "@/utils/class-names";

type BaseProps = {
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  className?: string;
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
  value,
  onChange,
  placeholder,
  type = "text",
  disabled,
  leading,
  trailing,
  maxLength,
}: InputProps) {
  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label className="text-sm font-medium">
          {label}
          {required ? <span className="text-red-600">*</span> : null}
        </label>
      )}
      <div
        className={cn(
          "flex items-center gap-2 rounded-2xl border bg-[var(--background)]/60",
          "border-[var(--border)] focus-within:border-[var(--accent)]/50",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      >
        {leading && (
          <div className="pl-3 text-[var(--foreground)]/70">{leading}</div>
        )}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          type={type}
          disabled={disabled}
          maxLength={maxLength}
          className="flex-1 bg-transparent px-4 py-2.5 outline-none"
        />
        {trailing && (
          <div className="pr-3 text-[var(--foreground)]/70">{trailing}</div>
        )}
      </div>
      {error ? (
        <div className="text-xs text-red-600">{error}</div>
      ) : helperText ? (
        <div className="text-xs text-[var(--foreground)]/60">{helperText}</div>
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
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: SelectProps) {
  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label className="text-sm font-medium">
          {label}
          {required ? <span className="text-red-600">*</span> : null}
        </label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            "w-full appearance-none rounded-2xl border bg-[var(--background)]/60 px-4 py-2.5 pr-10 outline-none",
            "border-[var(--border)] focus:border-[var(--accent)]/50",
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
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--foreground)]/60">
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
        <div className="text-xs text-red-600">{error}</div>
      ) : helperText ? (
        <div className="text-xs text-[var(--foreground)]/60">{helperText}</div>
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
  value,
  onChange,
  placeholder,
  rows = 4,
  disabled,
}: TextareaProps) {
  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label className="text-sm font-medium">
          {label}
          {required ? <span className="text-red-600">*</span> : null}
        </label>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className={cn(
          "w-full rounded-2xl border bg-[var(--background)]/60 px-4 py-2.5 outline-none resize-y",
          "border-[var(--border)] focus:border-[var(--accent)]/50",
          disabled && "opacity-50 cursor-not-allowed",
        )}
      />
      {error ? (
        <div className="text-xs text-red-600">{error}</div>
      ) : helperText ? (
        <div className="text-xs text-[var(--foreground)]/60">{helperText}</div>
      ) : null}
    </div>
  );
}

export type { Option };
