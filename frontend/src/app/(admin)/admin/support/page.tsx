import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Support inbox" };

export default function AdminSupportPage() {
  return <AdminPlaceholderView title="Support inbox" />;
}
