import type { Metadata } from "next";
import { AdminVerificationsView } from "@/features/admin-dashboard/components/admin-verifications-view";

export const metadata: Metadata = {
  title: "Verifications",
};

export default function AdminVerificationsPage() {
  return <AdminVerificationsView />;
}
