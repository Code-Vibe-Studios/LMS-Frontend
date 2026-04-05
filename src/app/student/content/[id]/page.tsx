import { notFound } from "next/navigation";

import { StudentContentDetailPage } from "@/features/content/student-content-detail-page";

export default async function StudentContentDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    notFound();
  }

  return <StudentContentDetailPage contentId={parsedId} />;
}
