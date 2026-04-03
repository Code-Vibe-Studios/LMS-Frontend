import { CalendarRange, Layers3, Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { formatCount, formatDate, formatRelativeTime } from "@/lib/utils/format";
import type { Batch } from "@/types/entities";

export function BatchSummaryCard({ batch }: { batch: Batch }) {
  return (
    <Card className="space-y-6" id="overview">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Batch overview</p>
          <h2 className="mt-3 font-display text-3xl text-ink-900">{batch.name}</h2>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            {batch.course.title} in {batch.course.category}
          </p>
        </div>
        <StatusPill label={batch.status} tone={batch.status === "ACTIVE" ? "success" : "neutral"} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-ink-100 bg-white/75 p-4">
          <div className="flex items-center gap-3 text-ocean-600">
            <Layers3 className="size-4" />
            <p className="text-xs font-semibold uppercase tracking-[0.18em]">Course</p>
          </div>
          <p className="mt-4 text-lg font-semibold text-ink-900">{batch.course.title}</p>
          <p className="mt-1 text-sm text-ink-400">{batch.course.category}</p>
        </div>

        <div className="rounded-[24px] border border-ink-100 bg-white/75 p-4">
          <div className="flex items-center gap-3 text-ocean-600">
            <CalendarRange className="size-4" />
            <p className="text-xs font-semibold uppercase tracking-[0.18em]">Schedule</p>
          </div>
          <p className="mt-4 text-lg font-semibold text-ink-900">{formatDate(batch.startDate)}</p>
          <p className="mt-1 text-sm text-ink-400">to {formatDate(batch.endDate)}</p>
        </div>

        <div className="rounded-[24px] border border-ink-100 bg-white/75 p-4">
          <div className="flex items-center gap-3 text-ocean-600">
            <Users className="size-4" />
            <p className="text-xs font-semibold uppercase tracking-[0.18em]">Faculty</p>
          </div>
          <p className="mt-4 text-lg font-semibold text-ink-900">{formatCount(batch.assignedTeachersCount, "teacher")}</p>
          <p className="mt-1 text-sm text-ink-400">Assigned to this cohort</p>
        </div>

        <div className="rounded-[24px] border border-ink-100 bg-white/75 p-4">
          <div className="flex items-center gap-3 text-ocean-600">
            <Users className="size-4" />
            <p className="text-xs font-semibold uppercase tracking-[0.18em]">Learners</p>
          </div>
          <p className="mt-4 text-lg font-semibold text-ink-900">{formatCount(batch.assignedStudentsCount, "student")}</p>
          <p className="mt-1 text-sm text-ink-400">Updated {formatRelativeTime(batch.updatedAt ?? batch.createdAt)}</p>
        </div>
      </div>
    </Card>
  );
}
