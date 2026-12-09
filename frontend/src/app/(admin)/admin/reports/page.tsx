import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Reports" };

export default function AdminReportsPage() {
  return <AdminPlaceholderView title="Reports" />;
}
