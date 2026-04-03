import { ArrowUpRight } from "lucide-react";

import { Card } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  trend,
}: {
  label: string;
  value: number;
  trend?: string;
}) {
  return (
    <Card className="rounded-[26px] bg-white/88">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-400">{label}</p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <p className="font-display text-4xl text-ink-900">{value}</p>
        {trend ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-ocean-100 px-3 py-1 text-xs font-semibold text-ocean-600">
            <ArrowUpRight className="size-3.5" />
            {trend}
          </span>
        ) : null}
      </div>
    </Card>
  );
}
