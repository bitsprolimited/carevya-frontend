"use client";

import { usePathname } from "next/navigation";
import { AuthPageSkeleton } from "@/components/shared/page-skeleton";
import { AdminSessionSkeleton } from "@/features/admin-dashboard/components/admin-skeleton";

export default function AdminLoading() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin/login")) {
    return (
      <div className="flex min-h-screen bg-[#F5F7FB]">
        <AuthPageSkeleton />
      </div>
    );
  }
  return <AdminSessionSkeleton />;
}
