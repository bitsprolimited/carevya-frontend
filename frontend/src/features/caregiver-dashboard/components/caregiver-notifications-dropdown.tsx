"use client";

import {
  CalendarDays,
  CheckCircle2,
  MessageSquare,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCaregiverNotificationsStore } from "@/features/caregiver-dashboard/hooks/use-caregiver-notifications-store";
import type { CaregiverNotification } from "@/features/caregiver-dashboard/types/notifications";
import { cn } from "@/lib/utils";

function NotificationIcon({
  type,
}: {
  type: CaregiverNotification["type"];
}) {
  const styles = {
    new_request: {
      wrap: "bg-[#E9F9F1] text-emerald-600",
      Icon: CheckCircle2,
    },
    payment: {
      wrap: "bg-[#EAF2FF] text-brand-blue",
      Icon: MessageSquare,
    },
    reminder: {
      wrap: "bg-[#FFF6E5] text-amber-600",
      Icon: CalendarDays,
    },
    withdrawal: {
      wrap: "bg-[#FEECEC] text-danger",
      Icon: Wallet,
    },
    message: {
      wrap: "bg-[#EAF2FF] text-brand-blue",
      Icon: MessageSquare,
    },
  }[type];

  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
        styles.wrap,
      )}
    >
      <styles.Icon className="size-4" aria-hidden />
    </span>
  );
}

export function CaregiverNotificationsDropdown({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const items = useCaregiverNotificationsStore((state) => state.items);
  const loading = useCaregiverNotificationsStore((state) => state.loading);
  const load = useCaregiverNotificationsStore((state) => state.load);
  const markAllRead = useCaregiverNotificationsStore(
    (state) => state.markAllRead,
  );
  const markRead = useCaregiverNotificationsStore((state) => state.markRead);
  const unreadCount = items.filter((item) => item.unread).length;

  useEffect(() => {
    if (!open) return;
    void load();
  }, [open, load]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        onClose();
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={rootRef}
      id={menuId}
      role="dialog"
      aria-label="Notifications"
      className="fixed inset-x-4 top-16 z-40 overflow-hidden sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-[22rem] rounded-2xl border border-[#E8EEF5] bg-white shadow-xl"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#E8EEF5] px-4 py-3">
        <p className="text-sm font-bold text-navy">Notifications</p>
        <button
          type="button"
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="text-xs font-semibold text-brand-blue hover:text-brand-blue-hover disabled:text-navy/30"
        >
          Mark all as read
        </button>
      </div>

      <ul className="max-h-[22rem] overflow-y-auto py-1">
        {loading && items.length === 0 ? (
          Array.from({ length: 4 }).map((_, index) => (
            <li
              key={index}
              className="flex items-start gap-3 px-4 py-3"
              aria-busy={index === 0 ? true : undefined}
              aria-label={index === 0 ? "Loading notifications" : undefined}
            >
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3.5 w-40 max-w-full" />
                <Skeleton className="h-3 w-56 max-w-full" />
                <Skeleton className="h-2.5 w-16" />
              </div>
            </li>
          ))
        ) : items.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-navy/50">
            No notifications yet.
          </li>
        ) : (
          items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                onClick={() => {
                  markRead(item.id);
                  onClose();
                }}
                className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-[#F8FAFC]"
              >
                <NotificationIcon type={item.type} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-navy">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-navy/60">
                    {item.body}
                  </span>
                  <span className="mt-1 block text-[0.6875rem] text-navy/40">
                    {item.timeLabel}
                  </span>
                </span>
                {item.unread ? (
                  <span
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-blue"
                    aria-label="Unread"
                  />
                ) : null}
              </Link>
            </li>
          ))
        )}
      </ul>

      <div className="border-t border-[#E8EEF5] px-4 py-3 text-center">
        <button
          type="button"
          onClick={() => {
            markAllRead();
            onClose();
          }}
          className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover"
        >
          View all notifications
        </button>
      </div>
    </div>
  );
}
