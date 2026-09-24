"use client";

import { Icon } from "@/utils/icon-mapping";
import { Button } from "./button";

type Props = {
  label: string;
  onClick?: () => void;
  event?: string;
  detail?: unknown;
  variant?: "primary" | "outline" | "soft";
  className?: string;
  icon?: string;
  disabled?: boolean;
};

export default function ActionButton({
  label,
  onClick,
  event,
  detail,
  variant = "primary",
  className,
  icon,
  disabled,
}: Props) {
  const handle = () => {
    if (event) {
      const e = new CustomEvent(event, { detail });
      window.dispatchEvent(e);
    }
    if (onClick) onClick();
  };
  return (
    <Button
      onClick={handle}
      className={className}
      disabled={disabled}
      variant={variant}
    >
      {icon && <Icon name={icon} size={16} className="flex-shrink-0" />}
      {label}
    </Button>
  );
}
