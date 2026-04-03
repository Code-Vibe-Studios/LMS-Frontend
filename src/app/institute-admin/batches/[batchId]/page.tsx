import { notFound } from "next/navigation";

import { BatchManagementPage } from "@/features/admin/batch-management-page";

export default async function InstituteAdminBatchManagementRoute({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  const parsedBatchId = Number(batchId);

  if (!Number.isInteger(parsedBatchId) || parsedBatchId <= 0) {
    notFound();
  }

  return <BatchManagementPage batchId={parsedBatchId} />;
}
