import { AssignedMembersTable } from "@/components/batches/assigned-members-table";
import type { BatchTeacher } from "@/types/entities";

interface AssignedTeachersTableProps {
  teachers: BatchTeacher[];
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (teacher: BatchTeacher) => void;
  removingId?: number | null;
  isLoading?: boolean;
}

export function AssignedTeachersTable({
  teachers,
  search,
  onSearchChange,
  onAdd,
  onRemove,
  removingId,
  isLoading,
}: AssignedTeachersTableProps) {
  return (
    <AssignedMembersTable
      addLabel="Add Teachers"
      description="Manage the teachers assigned to this batch without changing the batch setup itself."
      emptyDescription="No teachers assigned yet."
      emptyTitle="No teachers assigned yet"
      isLoading={isLoading}
      members={teachers}
      removingId={removingId}
      search={search}
      title="Teachers"
      onAdd={onAdd}
      onRemove={onRemove}
      onSearchChange={onSearchChange}
    />
  );
}
