"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { ArrowLeft } from "lucide-react";

import { AddStudentsModal } from "@/components/batches/add-students-modal";
import { AddTeachersModal } from "@/components/batches/add-teachers-modal";
import { AssignedStudentsTable } from "@/components/batches/assigned-students-table";
import { AssignedTeachersTable } from "@/components/batches/assigned-teachers-table";
import { BatchManagementTabs } from "@/components/batches/batch-management-tabs";
import { BatchSummaryCard } from "@/components/batches/batch-summary-card";
import { RemoveMemberConfirmDialog } from "@/components/batches/remove-member-confirm-dialog";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";
import {
  useAddBatchStudents,
  useAddBatchTeachers,
  useBatch,
  useBatchStudents,
  useBatchTeachers,
  useRemoveBatchStudent,
  useRemoveBatchTeacher,
} from "@/hooks/use-batches";
import { useStudentsQuery } from "@/hooks/use-students";
import { useTeachersQuery } from "@/hooks/use-teachers";
import type { BatchStudent, BatchTeacher, SelectionOption } from "@/types/entities";

function buildOptionDescription(email: string, status: "ACTIVE" | "INACTIVE") {
  return status === "ACTIVE" ? email : `${email} • ${status}`;
}

function filterMembers<T extends { fullName: string; email: string }>(members: T[], search: string) {
  const query = search.trim().toLowerCase();

  if (!query) {
    return members;
  }

  return members.filter((member) => `${member.fullName} ${member.email}`.toLowerCase().includes(query));
}

export function BatchManagementPage({ batchId }: { batchId: number }) {
  const [teacherSearch, setTeacherSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [isAddTeachersOpen, setIsAddTeachersOpen] = useState(false);
  const [isAddStudentsOpen, setIsAddStudentsOpen] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState<
    | {
        type: "teacher" | "student";
        id: number;
        name: string;
      }
    | null
  >(null);
  const deferredTeacherSearch = useDeferredValue(teacherSearch);
  const deferredStudentSearch = useDeferredValue(studentSearch);

  const batchQuery = useBatch(batchId);
  const batchTeachersQuery = useBatchTeachers(batchId);
  const batchStudentsQuery = useBatchStudents(batchId);
  const teachersQuery = useTeachersQuery();
  const studentsQuery = useStudentsQuery();
  const addBatchTeachersMutation = useAddBatchTeachers(batchId);
  const removeBatchTeacherMutation = useRemoveBatchTeacher(batchId);
  const addBatchStudentsMutation = useAddBatchStudents(batchId);
  const removeBatchStudentMutation = useRemoveBatchStudent(batchId);

  const batch = batchQuery.data;
  const assignedTeachers = batchTeachersQuery.data ?? [];
  const assignedStudents = batchStudentsQuery.data ?? [];
  const filteredTeachers = filterMembers(assignedTeachers, deferredTeacherSearch);
  const filteredStudents = filterMembers(assignedStudents, deferredStudentSearch);
  const assignedTeacherIds = new Set(assignedTeachers.map((teacher) => teacher.teacherId));
  const assignedStudentIds = new Set(assignedStudents.map((student) => student.studentId));
  const availableTeacherOptions = (teachersQuery.data ?? [])
    .filter((teacher) => !assignedTeacherIds.has(teacher.id))
    .map<SelectionOption>((teacher) => ({
      value: String(teacher.id),
      label: teacher.fullName,
      description: buildOptionDescription(teacher.email, teacher.status),
    }));
  const availableStudentOptions = (studentsQuery.data ?? [])
    .filter((student) => !assignedStudentIds.has(student.id))
    .map<SelectionOption>((student) => ({
      value: String(student.id),
      label: student.fullName,
      description: buildOptionDescription(student.email, student.status),
    }));

  const handleTeacherRemoval = (teacher: BatchTeacher) => {
    setPendingRemoval({
      type: "teacher",
      id: teacher.teacherId,
      name: teacher.fullName,
    });
  };

  const handleStudentRemoval = (student: BatchStudent) => {
    setPendingRemoval({
      type: "student",
      id: student.studentId,
      name: student.fullName,
    });
  };

  const handleConfirmRemoval = async () => {
    if (!pendingRemoval) {
      return;
    }

    if (pendingRemoval.type === "teacher") {
      await removeBatchTeacherMutation.mutateAsync(pendingRemoval.id);
    } else {
      await removeBatchStudentMutation.mutateAsync(pendingRemoval.id);
    }

    setPendingRemoval(null);
  };

  if (batchQuery.isLoading && !batch) {
    return (
      <div className="space-y-6">
        <div className="h-40 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-20 animate-pulse rounded-[28px] bg-ink-50" />
        <div className="h-96 animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (batchQuery.isError || !batch) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ocean-600">Batch management</p>
        <h1 className="font-display text-4xl text-ink-900">Batch unavailable</h1>
        <InlineError message="We couldn't load this batch. It may not exist anymore or the data could not be fetched right now." />
        <Link
          className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-700"
          href={APP_ROUTES.instituteAdminBatches}
        >
          <ArrowLeft className="size-4" />
          Back to batches
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-5 py-3 text-sm font-semibold text-ink-700 transition hover:border-ocean-200 hover:text-ocean-600"
            href={APP_ROUTES.instituteAdminBatches}
          >
            <ArrowLeft className="size-4" />
            Back to batches
          </Link>
        }
        description="Batch creation and membership management are handled separately here so you can keep cohorts flexible after launch."
        eyebrow="Operations"
        title={`Manage ${batch.name}`}
      />

      <BatchManagementTabs baseHref={`${APP_ROUTES.instituteAdminBatches}/${batch.id}`} />

      <BatchSummaryCard batch={batch} />

      <section className="space-y-4 scroll-mt-24" id="teachers">
        {batchTeachersQuery.isError ? (
          <InlineError message="Unable to load assigned teachers right now." />
        ) : null}
        <AssignedTeachersTable
          isLoading={batchTeachersQuery.isLoading}
          removingId={removeBatchTeacherMutation.isPending && pendingRemoval?.type === "teacher" ? pendingRemoval.id : null}
          search={teacherSearch}
          teachers={filteredTeachers}
          onAdd={() => setIsAddTeachersOpen(true)}
          onRemove={handleTeacherRemoval}
          onSearchChange={setTeacherSearch}
        />
      </section>

      <section className="space-y-4 scroll-mt-24" id="students">
        {batchStudentsQuery.isError ? (
          <InlineError message="Unable to load assigned students right now." />
        ) : null}
        <AssignedStudentsTable
          isLoading={batchStudentsQuery.isLoading}
          removingId={removeBatchStudentMutation.isPending && pendingRemoval?.type === "student" ? pendingRemoval.id : null}
          search={studentSearch}
          students={filteredStudents}
          onAdd={() => setIsAddStudentsOpen(true)}
          onRemove={handleStudentRemoval}
          onSearchChange={setStudentSearch}
        />
      </section>

      <AddTeachersModal
        isLoadingOptions={teachersQuery.isLoading}
        isSubmitting={addBatchTeachersMutation.isPending}
        open={isAddTeachersOpen}
        options={availableTeacherOptions}
        onClose={() => setIsAddTeachersOpen(false)}
        onSubmit={(values) => addBatchTeachersMutation.mutateAsync(values)}
      />

      <AddStudentsModal
        isLoadingOptions={studentsQuery.isLoading}
        isSubmitting={addBatchStudentsMutation.isPending}
        open={isAddStudentsOpen}
        options={availableStudentOptions}
        onClose={() => setIsAddStudentsOpen(false)}
        onSubmit={(values) => addBatchStudentsMutation.mutateAsync(values)}
      />

      <RemoveMemberConfirmDialog
        confirmLabel={pendingRemoval?.type === "teacher" ? "Remove teacher" : "Remove student"}
        description={
          pendingRemoval
            ? `${pendingRemoval.name} will be removed from the current batch membership list.`
            : "This member will be removed from the current batch membership list."
        }
        isLoading={removeBatchTeacherMutation.isPending || removeBatchStudentMutation.isPending}
        open={Boolean(pendingRemoval)}
        title={pendingRemoval?.type === "teacher" ? "Remove teacher from batch?" : "Remove student from batch?"}
        onClose={() => setPendingRemoval(null)}
        onConfirm={handleConfirmRemoval}
      />
    </div>
  );
}
