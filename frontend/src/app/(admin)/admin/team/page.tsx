import type { Metadata } from "next";
import { AdminTeamView } from "@/features/admin-dashboard/components/admin-team-view";

export const metadata: Metadata = { title: "Team members" };

export default function AdminTeamPage() {
  return <AdminTeamView />;
}
