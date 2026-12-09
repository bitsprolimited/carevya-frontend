import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Caregivers" };

export default function AdminCaregiversPage() {
  return <AdminPlaceholderView title="Caregivers" />;
}
