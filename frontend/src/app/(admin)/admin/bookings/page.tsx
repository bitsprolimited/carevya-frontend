import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Bookings" };

export default function AdminBookingsPage() {
  return <AdminPlaceholderView title="Bookings" />;
}
