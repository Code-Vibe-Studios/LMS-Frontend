"use client";

import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

const variantStyles = {
  primary: "bg-ink-900 text-white hover:bg-ink-700 disabled:bg-ink-200 disabled:text-ink-400",
  secondary: "bg-ocean-100 text-ocean-600 hover:bg-ocean-200 disabled:bg-ink-100 disabled:text-ink-400",
  outline: "border border-ink-200 bg-white text-ink-700 hover:border-ocean-200 hover:text-ocean-600 disabled:bg-white disabled:text-ink-400",
  ghost: "bg-transparent text-ink-600 hover:bg-white/80 hover:text-ink-900 disabled:text-ink-400",
  danger: "bg-danger-500 text-white hover:bg-red-700 disabled:bg-danger-50 disabled:text-danger-500",
} as const;

const sizeStyles = {
  sm: "h-10 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
} as const;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variantStyles;
  size?: keyof typeof sizeStyles;
  isLoading?: boolean;
}

export function Button({
  className,
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition disabled:cursor-not-allowed",
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <LoaderCircle className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
