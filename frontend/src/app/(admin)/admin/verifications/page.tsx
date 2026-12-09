import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Verifications" };

export default function AdminVerificationsPage() {
  return <AdminPlaceholderView title="Verifications" />;
}
