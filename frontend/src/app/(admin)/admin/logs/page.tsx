import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Logs" };

export default function AdminLogsPage() {
  return <AdminPlaceholderView title="Logs" />;
}
