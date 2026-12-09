import type { Metadata } from "next";
import { AdminPlaceholderView } from "@/features/admin-dashboard/components/admin-placeholder-view";

export const metadata: Metadata = { title: "Team members" };

export default function AdminTeamPage() {
  return <AdminPlaceholderView title="Team members" />;
}
