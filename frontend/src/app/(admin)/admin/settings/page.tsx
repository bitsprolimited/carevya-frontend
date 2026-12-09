import type { Metadata } from "next";
import { AdminSettingsView } from "@/features/admin-dashboard/components/admin-settings-view";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return <AdminSettingsView />;
}
