import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-ink-200 bg-white/55 px-6 py-12 text-center">
      <div className="rounded-full bg-sand-100 p-4 text-ocean-600">
        <Inbox className="size-5" />
      </div>
      <p className="mt-4 font-display text-2xl text-ink-900">{title}</p>
      <p className="mt-2 max-w-md text-sm leading-6 text-ink-500">{description}</p>
    </div>
  );
}
