import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPageSkeleton } from "@/components/shared/page-skeleton";
import { AdminLoginView } from "@/features/admin-dashboard/components/admin-login-view";

export const metadata: Metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen bg-[#F5F7FB]">
          <AuthPageSkeleton />
        </div>
      }
    >
      <AdminLoginView />
    </Suspense>
  );
}
