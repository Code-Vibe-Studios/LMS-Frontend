import { AlertCircle } from "lucide-react";

export function InlineError({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-2xl border border-danger-500/15 bg-danger-50 px-4 py-3 text-sm text-danger-500">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
