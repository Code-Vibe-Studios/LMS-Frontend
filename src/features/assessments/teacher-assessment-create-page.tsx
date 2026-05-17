"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { AssessmentForm } from "@/features/assessments/components/assessment-form";
import {
  useCreateAssessmentMutation,
  usePublishAssessmentMutation,
} from "@/features/assessments/hooks/use-assessments";
import { mapFormValuesToAssessmentPayload } from "@/features/assessments/utils/assessment-form-values";
import { useTeacherAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function TeacherAssessmentCreatePage() {
  const router = useRouter();
  const assignmentsQuery = useTeacherAssignmentsQuery();
  const createMutation = useCreateAssessmentMutation();
  const publishMutation = usePublishAssessmentMutation();

  const courseOptions = (assignmentsQuery.data?.courses ?? []).map((course) => ({
    value: String(course.id),
    label: course.title,
    description: course.category,
  }));
  const batchOptions = (assignmentsQuery.data?.batches ?? []).map((batch) => ({
    value: String(batch.id),
    label: `${batch.name} • ${batch.course.title}`,
    description: batch.course.title,
    courseId: String(batch.course.id),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        description="Draft the full assessment, including its schedule, evaluation rules, and question structure."
        eyebrow="Teacher workspace"
        title="Create assessment"
      />

      {assignmentsQuery.isError ? <InlineError message="Unable to load your assigned courses and batches." /> : null}

      {!assignmentsQuery.isLoading && !(assignmentsQuery.data?.batches.length ?? 0) ? (
        <Card>
          <EmptyState
            description="Your account needs at least one assigned batch before you can create an assessment."
            title="No batches available"
          />
        </Card>
      ) : (
        <AssessmentForm
          batchOptions={batchOptions}
          courseOptions={courseOptions}
          isSubmitting={createMutation.isPending || publishMutation.isPending}
          submitLabel="Create assessment"
          onSubmit={async (values, intent) => {
            const assessment = await createMutation.mutateAsync(mapFormValuesToAssessmentPayload(values));

            if (intent === "publish") {
              await publishMutation.mutateAsync({
                assessmentId: assessment.id,
                payload: {
                  notifyStudents: values.notifyStudentsByEmail,
                  customMessage: values.emailCustomMessage.trim() || null,
                },
              });
            }

            startTransition(() => {
              router.push(APP_ROUTES.teacherAssessmentDetail(assessment.id));
            });
          }}
        />
      )}
    </div>
  );
}
