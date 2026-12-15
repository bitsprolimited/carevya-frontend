"use client";

import { Bell, ChevronDown, LogOut, Settings, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AdminLogoutModal } from "@/features/admin-dashboard/components/admin-logout-modal";
import { useAdminSession } from "@/features/admin-dashboard/hooks/use-admin-session";
import { getAdminNotifications } from "@/features/admin-dashboard/services/admin-misc-service";
import { assets } from "@/lib/assets";
import { isCacheFresh } from "@/lib/page-cache";
import { cn } from "@/lib/utils";

let notificationsUnreadCache: { at: number; unread: number } | null = null;

export function AdminAccountControls({
  showName = true,
}: {
  showName?: boolean;
}) {
  const admin = useAdminSession((state) => state.admin);
  const displayName = admin?.name?.trim() || admin?.email || "Admin";
  const roleLabel =
    admin?.role === "super_admin" ? "Super admin" : "Admin";

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [unread, setUnread] = useState(
    () => notificationsUnreadCache?.unread ?? 0,
  );
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userMenuOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!userMenuRef.current?.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [userMenuOpen]);

  useEffect(() => {
    if (
      notificationsUnreadCache &&
      isCacheFresh(notificationsUnreadCache.at)
    ) {
      setUnread(notificationsUnreadCache.unread);
      return;
    }

    let cancelled = false;
    void getAdminNotifications()
      .then((data) => {
        if (cancelled) return;
        const next = data.unread ?? 0;
        notificationsUnreadCache = { at: Date.now(), unread: next };
        setUnread(next);
      })
      .catch(() => {
        if (cancelled) return;
        notificationsUnreadCache = { at: Date.now(), unread: 0 };
        setUnread(0);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/admin/notifications"
          aria-label="Notifications"
          className="relative inline-flex size-10 items-center justify-center rounded-full border border-[#E8EEF5] bg-white text-navy/60 transition-colors hover:bg-surface-soft hover:text-navy"
        >
          <Bell className="size-4" aria-hidden />
          {unread > 0 ? (
            <span className="absolute top-2 right-2 size-1.5 rounded-full bg-danger" />
          ) : null}
        </Link>

        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setUserMenuOpen((open) => !open)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border border-[#E8EEF5] bg-white py-1.5 pr-2.5 pl-1.5 transition-colors hover:bg-surface-soft",
              userMenuOpen && "bg-surface-soft",
            )}
          >
            <span className="relative size-8 overflow-hidden rounded-full bg-[#EAF2FF]">
              <Image
                src={assets.defaultAvatar}
                alt=""
                fill
                sizes="32px"
                className="object-cover"
              />
            </span>
            {showName ? (
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block truncate text-sm font-semibold text-navy">
                  {displayName}
                </span>
                <span className="block text-[0.6875rem] text-navy/45">
                  {roleLabel}
                </span>
              </span>
            ) : null}
            <ChevronDown
              className={cn(
                "size-4 text-navy/40 transition-transform",
                userMenuOpen && "rotate-180",
              )}
              aria-hidden
            />
          </button>

          {userMenuOpen ? (
            <div className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-xl border border-[#E8EEF5] bg-white py-1 shadow-lg">
              <Link
                href="/admin/settings"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-sm text-navy/75 hover:bg-surface-soft"
              >
                <Settings className="size-4" aria-hidden />
                Settings
              </Link>
              <Link
                href="/admin/team"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-sm text-navy/75 hover:bg-surface-soft"
              >
                <Users className="size-4" aria-hidden />
                Team members
              </Link>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  setLogoutOpen(true);
                }}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-danger hover:bg-danger/5"
              >
                <LogOut className="size-4" aria-hidden />
                Log out
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <AdminLogoutModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
      />
    </>
  );
}
