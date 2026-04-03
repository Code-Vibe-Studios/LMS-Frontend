import { cn } from "@/lib/utils/cn";

interface StatusPillProps {
  label: string;
  tone?: "success" | "neutral" | "warning" | "danger" | "info";
}

const toneStyles = {
  success: "bg-success-50 text-success-500",
  neutral: "bg-ink-100 text-ink-600",
  warning: "bg-sand-100 text-ocean-600",
  danger: "bg-danger-50 text-danger-500",
  info: "bg-ocean-100 text-ocean-600",
} as const;

export function StatusPill({ label, tone = "neutral" }: StatusPillProps) {
  return (
    <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-wide", toneStyles[tone])}>
      {label}
    </span>
  );
}
