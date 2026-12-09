import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return <AdminPlaceholderView title="Settings" />;
}
