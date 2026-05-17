"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { AssessmentForm } from "@/features/assessments/components/assessment-form";
import {
  usePublishAssessmentMutation,
  useTeacherAssessment,
  useUpdateAssessmentMutation,
} from "@/features/assessments/hooks/use-assessments";
import { mapAssessmentToFormValues, mapFormValuesToAssessmentPayload } from "@/features/assessments/utils/assessment-form-values";
import { useTeacherAssignmentsQuery } from "@/features/content/hooks/use-content-selectors";
import { Card } from "@/components/ui/card";
import { InlineError } from "@/components/ui/inline-error";
import { PageHeader } from "@/components/ui/page-header";
import { APP_ROUTES } from "@/lib/constants/routes";

export function TeacherAssessmentEditPage({ assessmentId }: { assessmentId: number }) {
  const router = useRouter();
  const assessmentQuery = useTeacherAssessment(assessmentId);
  const assignmentsQuery = useTeacherAssignmentsQuery();
  const updateMutation = useUpdateAssessmentMutation();
  const publishMutation = usePublishAssessmentMutation();

  const assessment = assessmentQuery.data;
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

  if (assessmentQuery.isLoading && !assessment) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-[32px] bg-ink-50" />
        <div className="h-[560px] animate-pulse rounded-[32px] bg-ink-50" />
      </div>
    );
  }

  if (assessmentQuery.isError || !assessment) {
    return (
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ocean-600">Teacher assessment</p>
        <h1 className="font-display text-4xl text-ink-900">Assessment unavailable</h1>
        <InlineError message="We couldn't load this assessment for editing." />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="Update editable assessment details and question content while respecting the current lifecycle rules."
        eyebrow="Teacher workspace"
        title="Edit assessment"
      />

      <AssessmentForm
        batchOptions={batchOptions}
        courseOptions={courseOptions}
        allowPublishNow={Boolean(assessment.canPublish)}
        immutableSectionsLocked={Boolean(assessment.immutableAfterPublish || assessment.status !== "DRAFT")}
        initialValues={mapAssessmentToFormValues(assessment)}
        isSubmitting={updateMutation.isPending || publishMutation.isPending}
        lifecycleMessage={assessment.lifecycleMessage}
        submitLabel="Save changes"
        onSubmit={async (values, intent) => {
          const nextAssessment = await updateMutation.mutateAsync({
            assessmentId: assessment.id,
            payload: mapFormValuesToAssessmentPayload(values),
          });

          if (intent === "publish" && nextAssessment.canPublish) {
            await publishMutation.mutateAsync({
              assessmentId: nextAssessment.id,
              payload: {
                notifyStudents: values.notifyStudentsByEmail,
                customMessage: values.emailCustomMessage.trim() || null,
              },
            });
          }

          startTransition(() => {
            router.push(APP_ROUTES.teacherAssessmentDetail(nextAssessment.id));
          });
        }}
      />
    </div>
  );
}
