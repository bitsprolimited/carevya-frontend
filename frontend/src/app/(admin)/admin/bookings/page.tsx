import type { Metadata } from "next";
import { AdminBookingsView } from "@/features/admin-dashboard/components/admin-bookings-view";

export const metadata: Metadata = {
  title: "Bookings",
};

export default function AdminBookingsPage() {
  return <AdminBookingsView />;
}
