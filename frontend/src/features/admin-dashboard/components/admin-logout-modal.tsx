"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useAdminSession } from "@/features/admin-dashboard/hooks/use-admin-session";
import { appToast } from "@/lib/toast";

export function AdminLogoutModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const signOut = useAdminSession((state) => state.signOut);
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await signOut();
      onClose();
      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      appToast.error(
        error instanceof Error ? error.message : "Could not log out.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={open} onClose={onClose} className="max-w-sm">
      <div className="rounded-2xl border border-[#E8EEF5] bg-white px-5 py-6 text-center shadow-xl sm:px-6">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-[#FEECEC] text-danger">
          <LogOut className="size-6" aria-hidden />
        </span>
        <h2 className="mt-4 text-xl font-bold tracking-tight text-navy">
          Log out of admin?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy/60">
          You&apos;ll need to sign in again to manage the CareVYA dashboard.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
            className="w-full rounded-full sm:flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleLogout}
            disabled={loading}
            className="w-full rounded-full bg-danger hover:bg-danger/90 sm:flex-1"
          >
            {loading ? "Logging out…" : "Log out"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
