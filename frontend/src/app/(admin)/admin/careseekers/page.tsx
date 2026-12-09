import type { Metadata } from "next";
import { AdminCareseekersView } from "@/features/admin-dashboard/components/admin-careseekers-view";

export const metadata: Metadata = {
  title: "Careseekers",
};

export default function AdminCareseekersPage() {
  return <AdminCareseekersView />;
}
