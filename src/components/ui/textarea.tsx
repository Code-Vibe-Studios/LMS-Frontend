import * as React from "react";

import { cn } from "@/lib/utils/cn";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "min-h-28 w-full rounded-2xl border border-ink-200 bg-white/85 px-4 py-3 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-ocean-500 focus:ring-4 focus:ring-ocean-100",
          className,
        )}
        {...props}
      />
    );
  },
);

Textarea.displayName = "Textarea";
