import type { Metadata } from "next";
import { AdminCaregiverProfileView } from "@/features/admin-dashboard/components/admin-caregiver-profile-view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const label = id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return {
    title: `${label} · Caregiver`,
  };
}

export default async function AdminCaregiverProfilePage({ params }: PageProps) {
  const { id } = await params;
  return <AdminCaregiverProfileView id={id} />;
}
