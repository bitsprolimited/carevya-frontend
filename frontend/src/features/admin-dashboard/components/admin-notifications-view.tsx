"use client";

import {
  CalendarDays,
  Flag,
  MessageCircle,
  Search,
  Star,
  UserRoundSearch,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ComponentType } from "react";
import { AdminShell } from "@/features/admin-dashboard/components/admin-shell";
import { AdminTopbar } from "@/features/admin-dashboard/components/admin-topbar";
import { AdminInlineError } from "@/features/admin-dashboard/components/admin-inline-error";
import { AdminCardListSkeleton } from "@/features/admin-dashboard/components/admin-skeleton";
import type {
  AdminNotificationCategory,
  AdminNotificationItem,
  AdminNotificationTone,
} from "@/features/admin-dashboard/data/notifications-mock";
import { useAdminQuery } from "@/features/admin-dashboard/hooks/use-admin-query";
import { asArray } from "@/features/admin-dashboard/services/admin-mappers";
import {
  getAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from "@/features/admin-dashboard/services/admin-misc-service";
import { mapNotificationRow } from "@/features/admin-dashboard/services/admin-view-mappers";
import { ApiError } from "@/lib/api";
import { appToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type TabId = "all" | "unread" | "verifications" | "reports" | "payments";

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "verifications", label: "Verifications" },
  { id: "reports", label: "Reports" },
  { id: "payments", label: "Payments" },
];

const TONE_STYLES: Record<AdminNotificationTone, string> = {
  danger: "bg-red-50 text-danger",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
  emerald: "bg-emerald-50 text-emerald-700",
  rose: "bg-rose-50 text-rose-700",
};

const CATEGORY_ICONS: Record<
  AdminNotificationCategory,
  ComponentType<{ className?: string }>
> = {
  reports: Flag,
  verifications: UserRoundSearch,
  payments: Wallet,
  support: MessageCircle,
  bookings: CalendarDays,
  reviews: Star,
};

function matchesTab(item: AdminNotificationItem, tab: TabId) {
  if (tab === "all") return true;
  if (tab === "unread") return item.unread;
  return item.category === tab;
}

export function AdminNotificationsView() {
  const { data, error, loading, reload } = useAdminQuery(async () => {
    const result = await getAdminNotifications();
    return asArray(result.items).map(mapNotificationRow);
  }, []);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [tab, setTab] = useState<TabId>("all");
  const [query, setQuery] = useState("");

  const items: AdminNotificationItem[] = useMemo(
    () =>
      (data ?? []).map((item) =>
        readIds.has(item.id) ? { ...item, unread: false } : item,
      ),
    [data, readIds],
  );

  const counts = useMemo(() => {
    return {
      all: items.length,
      unread: items.filter((item) => item.unread).length,
      verifications: items.filter((item) => item.category === "verifications")
        .length,
      reports: items.filter((item) => item.category === "reports").length,
      payments: items.filter((item) => item.category === "payments").length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!matchesTab(item, tab)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q)
      );
    });
  }, [items, tab, query]);

  const groups = useMemo(() => {
    const order: AdminNotificationItem["dayGroup"][] = [
      "Today",
      "Yesterday",
      "Earlier",
    ];
    return order
      .map((dayGroup) => ({
        dayGroup,
        items: filtered.filter((item) => item.dayGroup === dayGroup),
      }))
      .filter((group) => group.items.length > 0);
  }, [filtered]);

  async function markAllRead() {
    try {
      await markAllAdminNotificationsRead();
      setReadIds(new Set());
      reload();
    } catch (err) {
      appToast.error(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Could not mark notifications as read.",
      );
    }
  }

  function markRead(id: string) {
    const target = items.find((item) => item.id === id);
    if (!target?.unread) return;
    setReadIds((current) => new Set(current).add(id));
    void markAdminNotificationRead(id).catch(() => {
      setReadIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    });
  }

  return (
    <AdminShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <AdminTopbar
            title="Notifications"
            subtitle="Updates that need an admin"
          />
          <div className="relative flex h-11 min-w-0 items-center rounded-full border border-[#D7E0EA] bg-white px-4 shadow-sm lg:max-w-md lg:flex-1">
            <Search className="size-4 shrink-0 text-navy/40" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search requests, careseekers or bookings"
              className="min-w-0 flex-1 bg-transparent px-3 text-sm text-navy outline-none placeholder:text-navy/40"
            />
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#E8EEF5] px-4 pt-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-1 overflow-x-auto">
              {TABS.map((item) => {
                const active = tab === item.id;
                const count =
                  item.id === "verifications" ||
                  item.id === "reports" ||
                  item.id === "payments"
                    ? undefined
                    : counts[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "relative shrink-0 px-3 pb-3 text-sm font-medium transition-colors",
                      active
                        ? "text-brand-blue"
                        : "text-navy/50 hover:text-navy",
                    )}
                  >
                    {item.label}
                    {typeof count === "number" ? ` (${count})` : null}
                    {active ? (
                      <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-brand-blue" />
                    ) : null}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={counts.unread === 0}
              className="mb-3 self-start text-sm font-semibold text-brand-blue hover:underline disabled:cursor-not-allowed disabled:opacity-40 lg:mb-0"
            >
              Mark all as read
            </button>
          </div>

          <div className="space-y-6 px-4 py-5 sm:px-5">
            <AdminInlineError message={error} onRetry={reload} />
            {groups.map((group) => (
              <div key={group.dayGroup}>
                <h2 className="mb-3 text-sm font-semibold text-navy/45">
                  {group.dayGroup}
                </h2>
                <ul className="space-y-3">
                  {group.items.map((item) => {
                    const Icon = CATEGORY_ICONS[item.category];
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={() => markRead(item.id)}
                          className="flex items-start gap-3 rounded-2xl border border-[#E8EEF5] bg-white px-4 py-3.5 transition-colors hover:bg-[#F8FAFC]"
                        >
                          <span
                            className={cn(
                              "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
                              TONE_STYLES[item.tone],
                            )}
                          >
                            <Icon className="size-4" aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-3">
                              <span className="text-sm font-semibold text-navy">
                                {item.title}
                              </span>
                              <span className="flex shrink-0 items-center gap-2">
                                <span className="text-xs text-navy/40">
                                  {item.timeLabel}
                                </span>
                                {item.unread ? (
                                  <span className="size-2 rounded-full bg-brand-blue" />
                                ) : (
                                  <span className="size-2" />
                                )}
                              </span>
                            </span>
                            <span className="mt-1 block text-sm leading-relaxed text-navy/55">
                              {item.body}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            {groups.length === 0 ? (
              loading ? (
                <div className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-sm">
                  <ul className="space-y-3">
                    <AdminCardListSkeleton rows={6} />
                  </ul>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#D7E0EA] px-6 py-16 text-center">
                  <p className="text-sm text-navy/45">
                    {error
                      ? "No notifications to show."
                      : "No notifications match these filters."}
                  </p>
                </div>
              )
            ) : null}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
