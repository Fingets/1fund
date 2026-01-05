"use client";

import { useMemo } from "react";

type PasswordStrengthProps = {
  password: string;
};

type StrengthLevel = "weak" | "fair" | "good" | "strong";

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const strength = useMemo(() => {
    if (!password) return null;

    let score = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    score += checks.length ? 1 : 0;
    score += checks.lowercase ? 1 : 0;
    score += checks.uppercase ? 1 : 0;
    score += checks.number ? 1 : 0;
    score += checks.special ? 1 : 0;

    if (score <= 2) return { level: "weak" as StrengthLevel, score, checks };
    if (score === 3) return { level: "fair" as StrengthLevel, score, checks };
    if (score === 4) return { level: "good" as StrengthLevel, score, checks };
    return { level: "strong" as StrengthLevel, score, checks };
  }, [password]);

  if (!strength || !password) return null;

  const colors = {
    weak: "bg-red-500",
    fair: "bg-orange-500",
    good: "bg-yellow-500",
    strong: "bg-green-500",
  };

  const checkColors = {
    passed: "bg-green-500",
    failed: "bg-[var(--border)]",
  };

  const labels = {
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${colors[strength.level]}`}
            style={{ width: `${(strength.score / 5) * 100}%` }}
          />
        </div>
        <span className="text-xs font-medium text-[var(--muted)]">
          {labels[strength.level]}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <div
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              strength.checks.length ? checkColors.passed : checkColors.failed
            }`}
          />
          <span className="text-[var(--muted)]">8+ characters</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              strength.checks.lowercase
                ? checkColors.passed
                : checkColors.failed
            }`}
          />
          <span className="text-[var(--muted)]">Lowercase</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              strength.checks.uppercase
                ? checkColors.passed
                : checkColors.failed
            }`}
          />
          <span className="text-[var(--muted)]">Uppercase</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              strength.checks.number ? checkColors.passed : checkColors.failed
            }`}
          />
          <span className="text-[var(--muted)]">Number</span>
        </div>
        <div className="flex items-center gap-1.5 col-span-2">
          <div
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              strength.checks.special ? checkColors.passed : checkColors.failed
            }`}
          />
          <span className="text-[var(--muted)]">Special character</span>
        </div>
      </div>
    </div>
  );
}
