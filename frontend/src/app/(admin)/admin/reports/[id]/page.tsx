import type { Metadata } from "next";
import { AdminReportDetailView } from "@/features/admin-dashboard/components/admin-report-detail-view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const code = id.toUpperCase().startsWith("R-")
    ? id.toUpperCase()
    : id.toUpperCase().startsWith("R")
      ? id.toUpperCase()
      : `R-${id.toUpperCase()}`;
  return {
    title: `Report ${code}`,
  };
}

export default async function AdminReportDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <AdminReportDetailView id={id} />;
}
