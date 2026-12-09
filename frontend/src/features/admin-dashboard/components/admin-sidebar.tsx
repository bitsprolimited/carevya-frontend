"use client";

import {
  BookUser,
  ClipboardList,
  FileBarChart2,
  Inbox,
  LayoutGrid,
  LogOut,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  WalletCards,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { adminNavBadges } from "@/features/admin-dashboard/data/mock";
import { LogoutConfirmModal } from "@/features/dashboard/components/logout-confirm-modal";
import { assets } from "@/lib/assets";
import { cn } from "@/lib/utils";

const menuLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutGrid, exact: true },
  {
    href: "/admin/verifications",
    label: "Verifications",
    icon: ShieldCheck,
    badge: adminNavBadges.verifications,
  },
  { href: "/admin/caregivers", label: "Caregivers", icon: Users },
  { href: "/admin/careseekers", label: "Careseekers", icon: BookUser },
  { href: "/admin/bookings", label: "Bookings", icon: ClipboardList },
  { href: "/admin/transactions", label: "Transactions", icon: WalletCards },
  {
    href: "/admin/reports",
    label: "Reports",
    icon: FileBarChart2,
    badge: adminNavBadges.reports,
  },
  {
    href: "/admin/support",
    label: "Support inbox",
    icon: Inbox,
    badge: adminNavBadges.support,
  },
] as const;

const adminLinks = [
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/team", label: "Team members", icon: Users },
  { href: "/admin/logs", label: "Logs", icon: ScrollText },
] as const;

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  badge,
}: {
  href: string;
  label: string;
  icon: typeof LayoutGrid;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-[#E8F0FE] text-brand-blue"
          : "text-navy/70 hover:bg-surface-soft hover:text-navy",
      )}
    >
      <Icon className="size-[1.125rem] shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {badge ? (
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-[0.625rem] font-semibold text-white">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

export function AdminSidebar({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <aside
        className={cn(
          "flex h-full w-[15rem] shrink-0 flex-col border-r border-[#E8EEF5] bg-white",
          className,
        )}
      >
        <div className="flex items-center gap-2 px-5 pt-5 pb-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2"
            onClick={onNavigate}
          >
            <span className="relative size-8 overflow-hidden">
              <Image
                src={assets.logo}
                alt=""
                fill
                sizes="32px"
                className="object-contain"
              />
            </span>
            <span className="text-lg font-bold tracking-tight text-navy">
              <span className="text-brand-blue">Care</span>VYA
            </span>
          </Link>
        </div>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
          <div>
            <p className="mb-2 px-3 text-[0.6875rem] font-semibold tracking-wide text-navy/40 uppercase">
              Menu
            </p>
            <nav className="flex flex-col gap-0.5" aria-label="Main">
              {menuLinks.map((link) => (
                <span key={link.href} onClick={onNavigate}>
                  <NavItem
                    href={link.href}
                    label={link.label}
                    icon={link.icon}
                    active={isActive(link.href, "exact" in link && link.exact)}
                    badge={"badge" in link ? link.badge : undefined}
                  />
                </span>
              ))}
            </nav>
          </div>

          <div>
            <p className="mb-2 px-3 text-[0.6875rem] font-semibold tracking-wide text-navy/40 uppercase">
              Admin
            </p>
            <nav className="flex flex-col gap-0.5" aria-label="Admin">
              {adminLinks.map((link) => (
                <span key={link.href} onClick={onNavigate}>
                  <NavItem
                    href={link.href}
                    label={link.label}
                    icon={link.icon}
                    active={isActive(link.href)}
                  />
                </span>
              ))}
            </nav>
          </div>
        </div>

        <div className="border-t border-[#E8EEF5] px-3 py-3">
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              setLogoutOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger transition-colors hover:bg-danger/5"
          >
            <LogOut className="size-[1.125rem]" aria-hidden />
            Log out
          </button>
        </div>
      </aside>

      <LogoutConfirmModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
      />
    </>
  );
}
