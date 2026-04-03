import type { ReactNode } from "react";

import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

interface Column<T> {
  key: string;
  header: string;
  className?: string;
  cell: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  title: string;
  description?: string;
  columns: Column<T>[];
  rows: T[];
  isLoading?: boolean;
  emptyTitle: string;
  emptyDescription: string;
}

export function DataTable<T>({
  title,
  description,
  columns,
  rows,
  isLoading,
  emptyTitle,
  emptyDescription,
}: DataTableProps<T>) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-ink-100 px-6 py-5">
        <p className="text-lg font-semibold text-ink-900">{title}</p>
        {description ? <p className="mt-1 text-sm text-ink-500">{description}</p> : null}
      </div>
      {isLoading ? (
        <div className="space-y-3 px-6 py-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="h-14 animate-pulse rounded-2xl bg-ink-50" key={index} />
          ))}
        </div>
      ) : rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-ink-100">
            <thead className="bg-white/60">
              <tr>
                {columns.map((column) => (
                  <th
                    className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-ink-400"
                    key={column.key}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white/35">
              {rows.map((row, rowIndex) => (
                <tr className="hover:bg-ocean-50/30" key={rowIndex}>
                  {columns.map((column) => (
                    <td className="px-6 py-4 align-top text-sm text-ink-700" key={column.key}>
                      <div className={column.className}>{column.cell(row)}</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6">
          <EmptyState description={emptyDescription} title={emptyTitle} />
        </div>
      )}
    </Card>
  );
}
