import { redirect } from "next/navigation";

import { APP_ROUTES } from "@/lib/constants/routes";

export default function SuperAdminIndexRoute() {
  redirect(APP_ROUTES.superAdminDashboard);
}
