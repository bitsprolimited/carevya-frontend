import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminLoginView } from "@/features/admin-dashboard/components/admin-login-view";

export const metadata: Metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] text-sm text-navy/55">
          Loading…
        </div>
      }
    >
      <AdminLoginView />
    </Suspense>
  );
}
