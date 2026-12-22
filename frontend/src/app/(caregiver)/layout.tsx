import { CaregiverAuthGate } from "@/features/caregiver-dashboard/components/caregiver-auth-gate";

export const revalidate = 60;

export default function CaregiverLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <CaregiverAuthGate>{children}</CaregiverAuthGate>;
}
