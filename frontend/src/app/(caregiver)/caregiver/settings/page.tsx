import type { Metadata } from "next";
import { CaregiverSettingsView } from "@/features/caregiver-dashboard/components/caregiver-settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage caregiver notifications, privacy, and account settings.",
};

export default function CaregiverSettingsPage() {
  return <CaregiverSettingsView />;
}
