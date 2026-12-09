import type { Metadata } from "next";
import { AdminCaregiversView } from "@/features/admin-dashboard/components/admin-caregivers-view";

export const metadata: Metadata = {
  title: "Caregivers",
};

export default function AdminCaregiversPage() {
  return <AdminCaregiversView />;
}
