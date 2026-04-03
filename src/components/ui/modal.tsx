"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils/cn";

const sizeStyles = {
  md: "max-w-2xl",
  lg: "max-w-4xl",
} as const;

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: keyof typeof sizeStyles;
  contentClassName?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "lg",
  contentClassName,
}: ModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/45 px-4 py-8 sm:px-6 lg:py-12"
      role="dialog"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={cn(
          "surface-card w-full rounded-[32px] border border-white/60 shadow-[0_30px_80px_rgba(15,23,42,0.18)]",
          sizeStyles[size],
          contentClassName,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-6 py-5 sm:px-7">
          <div>
            <h2 className="font-display text-3xl leading-tight text-ink-900">{title}</h2>
            {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-500">{description}</p> : null}
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-full border border-ink-200 bg-white p-2 text-ink-500 transition hover:border-ocean-200 hover:text-ocean-600"
            type="button"
            onClick={onClose}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="px-6 py-6 sm:px-7">{children}</div>

        {footer ? <div className="border-t border-ink-100 px-6 py-5 sm:px-7">{footer}</div> : null}
      </div>
    </div>
  );
}
