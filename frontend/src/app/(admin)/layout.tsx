import { AdminAuthGate } from "@/features/admin-dashboard/components/admin-auth-gate";

export const revalidate = 60;

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AdminAuthGate>{children}</AdminAuthGate>;
}
