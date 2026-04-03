import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchField } from "@/components/ui/search-field";
import { StatusPill } from "@/components/ui/status-pill";
import type { BatchStudent, BatchTeacher } from "@/types/entities";

type BatchMember = BatchTeacher | BatchStudent;

interface AssignedMembersTableProps<T extends BatchMember> {
  title: string;
  description: string;
  members: T[];
  search: string;
  onSearchChange: (value: string) => void;
  addLabel: string;
  onAdd: () => void;
  onRemove: (member: T) => void;
  removingId?: number | null;
  isLoading?: boolean;
  emptyTitle: string;
  emptyDescription: string;
}

export function AssignedMembersTable<T extends BatchMember>({
  title,
  description,
  members,
  search,
  onSearchChange,
  addLabel,
  onAdd,
  onRemove,
  removingId,
  isLoading,
  emptyTitle,
  emptyDescription,
}: AssignedMembersTableProps<T>) {
  return (
    <Card className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-2xl font-semibold text-ink-900">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-ink-500">{description}</p>
        </div>
        <Button type="button" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>

      <SearchField placeholder={`Search ${title.toLowerCase()}`} value={search} onChange={onSearchChange} />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="h-16 animate-pulse rounded-[24px] bg-ink-50" key={index} />
          ))}
        </div>
      ) : members.length > 0 ? (
        <div className="overflow-x-auto rounded-[24px] border border-ink-100">
          <table className="min-w-full divide-y divide-ink-100">
            <thead className="bg-white/70">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Name</th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Email</th>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Status</th>
                <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.18em] text-ink-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 bg-white/35">
              {members.map((member) => (
                <tr className="hover:bg-ocean-50/30" key={member.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-ink-900">{member.fullName}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-ink-600">{member.email}</td>
                  <td className="px-5 py-4">
                    <StatusPill label={member.status} tone={member.status === "ACTIVE" ? "success" : "neutral"} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      disabled={removingId === member.id}
                      isLoading={removingId === member.id}
                      size="sm"
                      type="button"
                      variant="outline"
                      onClick={() => onRemove(member)}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : search.trim() ? (
        <div className="rounded-[24px] border border-dashed border-ink-200 bg-white/55 px-6 py-10 text-center text-sm text-ink-500">
          No matching members found for this search.
        </div>
      ) : (
        <EmptyState description={emptyDescription} title={emptyTitle} />
      )}
    </Card>
  );
}
