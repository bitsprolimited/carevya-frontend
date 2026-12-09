import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Careseekers" };

export default function AdminCareseekersPage() {
  return <AdminPlaceholderView title="Careseekers" />;
}
