import { AssignedMembersTable } from "@/components/batches/assigned-members-table";
import type { BatchStudent } from "@/types/entities";

interface AssignedStudentsTableProps {
  students: BatchStudent[];
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (student: BatchStudent) => void;
  removingId?: number | null;
  isLoading?: boolean;
}

export function AssignedStudentsTable({
  students,
  search,
  onSearchChange,
  onAdd,
  onRemove,
  removingId,
  isLoading,
}: AssignedStudentsTableProps) {
  return (
    <AssignedMembersTable
      addLabel="Add Students"
      description="Manage learner enrollment for this batch after the batch has already been created."
      emptyDescription="No students assigned yet."
      emptyTitle="No students assigned yet"
      isLoading={isLoading}
      members={students}
      removingId={removingId}
      search={search}
      title="Students"
      onAdd={onAdd}
      onRemove={onRemove}
      onSearchChange={onSearchChange}
    />
  );
}
