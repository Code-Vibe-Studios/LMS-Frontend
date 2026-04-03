import type { ReactNode } from "react";

export function FormField({
  label,
  required,
  description,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  description?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="flex items-center gap-1 text-sm font-semibold text-ink-700">
        {label}
        {required ? <span className="text-danger-500">*</span> : null}
      </span>
      {children}
      {description ? <p className="text-xs leading-5 text-ink-400">{description}</p> : null}
      {error ? <p className="text-xs font-medium text-danger-500">{error}</p> : null}
    </label>
  );
}
