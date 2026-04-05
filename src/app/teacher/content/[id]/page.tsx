import { notFound } from "next/navigation";

import { TeacherContentDetailPage } from "@/features/content/teacher-content-detail-page";

export default async function TeacherContentDetailRoute({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ debug?: string }>;
}) {
  const [{ id }, resolvedSearchParams] = await Promise.all([params, searchParams]);
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    notFound();
  }

  return <TeacherContentDetailPage contentId={parsedId} debugMode={resolvedSearchParams.debug === "1"} mode="view" />;
}
