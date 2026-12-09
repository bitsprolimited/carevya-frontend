import type { Metadata } from "next";
import { AdminBookingDetailView } from "@/features/admin-dashboard/components/admin-booking-detail-view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const code = id.toUpperCase().startsWith("CV-")
    ? `#${id.toUpperCase()}`
    : id;
  return {
    title: `Booking ${code}`,
  };
}

export default async function AdminBookingDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <AdminBookingDetailView id={id} />;
}
