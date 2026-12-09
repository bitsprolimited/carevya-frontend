import type { Metadata } from "next";
import { AdminReportsView } from "@/features/admin-dashboard/components/admin-reports-view";

export const metadata: Metadata = { title: "Reports" };

export default function AdminReportsPage() {
  return <AdminReportsView />;
}
