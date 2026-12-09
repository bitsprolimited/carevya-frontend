import type { Metadata } from "next";
import { AdminNotificationsView } from "@/features/admin-dashboard/components/admin-notifications-view";

export const metadata: Metadata = { title: "Notifications" };

export default function AdminNotificationsPage() {
  return <AdminNotificationsView />;
}
