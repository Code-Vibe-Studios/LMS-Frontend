import * as React from "react";

import { cn } from "@/lib/utils/cn";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-12 w-full rounded-2xl border border-ink-200 bg-white/85 px-4 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-ocean-500 focus:ring-4 focus:ring-ocean-100",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
