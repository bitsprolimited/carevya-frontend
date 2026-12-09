import type { Metadata } from "next";
import { AdminLogsView } from "@/features/admin-dashboard/components/admin-logs-view";

export const metadata: Metadata = { title: "Logs" };

export default function AdminLogsPage() {
  return <AdminLogsView />;
}
