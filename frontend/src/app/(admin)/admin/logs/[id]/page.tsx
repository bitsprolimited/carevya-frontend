import type { Metadata } from "next";
import { AdminLogDetailView } from "@/features/admin-dashboard/components/admin-log-detail-view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Log · ${id}`,
  };
}

export default async function AdminLogDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <AdminLogDetailView id={id} />;
}
