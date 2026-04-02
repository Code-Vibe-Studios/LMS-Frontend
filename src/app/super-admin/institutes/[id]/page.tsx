"use client";

import { useParams } from "next/navigation";

import { InstituteDetailsView } from "@/features/super-admin/institutes/components/institute-details-view";

export default function InstituteDetailsPage() {
  const params = useParams<{ id: string }>();

  return <InstituteDetailsView instituteId={params.id} />;
}
