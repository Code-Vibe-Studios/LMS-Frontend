import { cn } from "@/lib/utils/cn";
import type { ContentType } from "@/features/content/types/content";
import { getContentTypeEmoji, getContentTypeLabel } from "@/features/content/utils/content-file";

export function ContentTypeIcon({
  type,
  showLabel = true,
  className,
}: {
  type: ContentType;
  showLabel?: boolean;
  className?: string;
}) {
  const toneClasses =
    type === "VIDEO"
      ? "bg-ocean-100 text-ocean-700"
      : type === "IMAGE"
        ? "bg-amber-100 text-amber-700"
        : "bg-slate-100 text-slate-700";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold",
        toneClasses,
        className,
      )}
    >
      <span aria-hidden="true" className="text-base leading-none">
        {getContentTypeEmoji(type)}
      </span>
      {showLabel ? getContentTypeLabel(type) : null}
    </span>
  );
}
