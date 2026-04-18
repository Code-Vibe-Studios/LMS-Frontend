import { InstituteAdminLiveClassDetailPage } from "@/features/live-classes/institute-admin-live-class-detail-page";

export default async function InstituteAdminLiveClassDetailRoute({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <InstituteAdminLiveClassDetailPage sessionId={sessionId} />;
}
