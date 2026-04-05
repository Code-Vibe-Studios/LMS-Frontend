import { notFound } from "next/navigation";

import { StudentBatchContentPage } from "@/features/content/student-batch-content-page";

export default async function StudentBatchContentRoute({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  const parsedBatchId = Number(batchId);

  if (!Number.isInteger(parsedBatchId) || parsedBatchId <= 0) {
    notFound();
  }

  return <StudentBatchContentPage batchId={parsedBatchId} />;
}
