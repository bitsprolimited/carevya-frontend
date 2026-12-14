"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAdminSession } from "@/features/admin-dashboard/hooks/use-admin-session";

export function AdminAuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const status = useAdminSession((state) => state.status);
  const bootstrap = useAdminSession((state) => state.bootstrap);
  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (status === "unauthenticated" && !isLoginRoute) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
    }
    if (status === "authenticated" && isLoginRoute) {
      router.replace("/admin");
    }
  }, [status, isLoginRoute, pathname, router]);

  if (isLoginRoute) return <>{children}</>;

  if (status === "idle" || status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] text-sm text-navy/55">
        Checking admin session…
      </div>
    );
  }

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] text-sm text-navy/55">
        Redirecting to admin login…
      </div>
    );
  }

  return <>{children}</>;
}
