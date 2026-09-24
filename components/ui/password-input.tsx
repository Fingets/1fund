"use client";

import { useState, type HTMLInputAutoCompleteAttribute } from "react";
import { useTranslations } from "next-intl";
import { Input } from "./form-controls";
import { Eye, EyeOff } from "lucide-react";

type PasswordInputProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  className?: string;
  disabled?: boolean;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  name?: string;
};

export function PasswordInput({
  label,
  value,
  onChange,
  placeholder = "••••••••",
  required,
  error,
  helperText,
  className,
  disabled,
  autoComplete,
  name,
}: PasswordInputProps) {
  const t = useTranslations("shared.passwordInput");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={className}>
      <div className="relative">
        <Input
          label={label}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          type={showPassword ? "text" : "password"}
          required={required}
          error={error}
          helperText={helperText}
          disabled={disabled}
          autoComplete={autoComplete}
          name={name}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={disabled}
              aria-pressed={showPassword}
              className="flex h-10 w-10 items-center justify-center rounded-control hover:bg-background transition-colors"
              aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            >
              {showPassword ? (
                <EyeOff size={20} className="text-muted" />
              ) : (
                <Eye size={20} className="text-muted" />
              )}
            </button>
          }
        />
      </div>
    </div>
  );
}
