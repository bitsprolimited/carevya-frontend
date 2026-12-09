import type { Metadata } from "next";
import { AdminVerificationDetailView } from "@/features/admin-dashboard/components/admin-verification-detail-view";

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
    title: `${label} · Verification`,
  };
}

export default async function AdminVerificationDetailPage({
  params,
}: PageProps) {
  const { id } = await params;
  return <AdminVerificationDetailView id={id} />;
}
