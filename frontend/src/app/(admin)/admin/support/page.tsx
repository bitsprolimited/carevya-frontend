import type { Metadata } from "next";
import { AdminSupportView } from "@/features/admin-dashboard/components/admin-support-view";

export const metadata: Metadata = { title: "Support inbox" };

export default function AdminSupportPage() {
  return <AdminSupportView />;
}
