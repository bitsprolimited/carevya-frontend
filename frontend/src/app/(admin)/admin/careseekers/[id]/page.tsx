import type { Metadata } from "next";
import { AdminCareseekerProfileView } from "@/features/admin-dashboard/components/admin-careseeker-profile-view";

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
    title: `${label} · Careseeker`,
  };
}

export default async function AdminCareseekerProfilePage({
  params,
}: PageProps) {
  const { id } = await params;
  return <AdminCareseekerProfileView id={id} />;
}
