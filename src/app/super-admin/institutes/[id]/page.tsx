import { SuperAdminInstituteDetailPage } from "@/features/super-admin/super-admin-institute-detail-page";

export default async function SuperAdminInstituteDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <SuperAdminInstituteDetailPage instituteId={id} />;
}
