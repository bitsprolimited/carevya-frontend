"use client";

import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  Inbox,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CaregiverShell } from "@/features/caregiver-dashboard/components/caregiver-shell";
import {
  CaregiverListSkeleton,
  CaregiverTableRowsSkeleton,
} from "@/features/caregiver-dashboard/components/caregiver-skeleton";
import { CaregiverTopbar } from "@/features/caregiver-dashboard/components/caregiver-topbar";
import type { CaregiverBookingStatus } from "@/features/caregiver-dashboard/data/mock";
import { useCaregiverBookingsStore } from "@/features/caregiver-dashboard/hooks/use-caregiver-bookings-store";
import { useCaregiverRequestsStore } from "@/features/caregiver-dashboard/hooks/use-caregiver-requests-store";
import { mapEarningsSummary } from "@/features/caregiver-dashboard/lib/map-caregiver-earnings";
import {
  formatNaira,
  initialsFromName,
} from "@/features/caregiver-dashboard/lib/record-helpers";
import { getCaregiverEarningsSummary } from "@/features/caregiver-dashboard/services/caregiver-earnings-service";
import {
  mapCaregiverAppointments,
  type CaregiverAppointmentPreview,
} from "@/features/caregiver-dashboard/lib/map-caregiver-home";
import { getCaregiverAppointments } from "@/features/caregiver-dashboard/services/caregiver-home-service";
import { mapThreadListItem } from "@/features/messages/lib/map-messages-api";
import { listMessageThreads } from "@/features/messages/services/messages-service";
import { cn } from "@/lib/utils";

function monthRange(now = new Date()) {
  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const to = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { from, to };
}

type RecentMessagePreview = {
  id: string;
  name: string;
  initials: string;
  preview: string;
  timeLabel: string;
  unread: boolean;
};

function statusStyles(status: CaregiverBookingStatus) {
  if (status === "successful") {
    return {
      label: "Successful",
      className: "bg-[#E9F9F1] text-emerald-700",
    };
  }
  if (status === "rejected") {
    return {
      label: "Rejected",
      className: "bg-[#FEECEC] text-danger",
    };
  }
  return {
    label: "Pending",
    className: "bg-[#FFF6E5] text-amber-700",
  };
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  loading = false,
}: {
  label: string;
  value: string;
  icon: typeof CalendarDays;
  tone: "rose" | "blue" | "green" | "purple";
  loading?: boolean;
}) {
  const tones = {
    rose: {
      card: "bg-[#FDECEE]",
      icon: "bg-white text-[#E45B6B]",
    },
    blue: {
      card: "bg-[#EAF2FF]",
      icon: "bg-white text-brand-blue",
    },
    green: {
      card: "bg-[#EAF8F1]",
      icon: "bg-white text-emerald-600",
    },
    purple: {
      card: "bg-[#F1ECFF]",
      icon: "bg-white text-[#7B61FF]",
    },
  }[tone];

  return (
    <div
      className={cn(
        "flex min-h-[5.5rem] items-center gap-3 rounded-2xl px-4 py-3.5",
        tones.card,
      )}
    >
      <span
        className={cn(
          "inline-flex size-10 shrink-0 items-center justify-center rounded-xl",
          tones.icon,
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        {loading ? (
          <Skeleton className="my-1 h-6 w-16 bg-white/80" />
        ) : (
          <p className="truncate text-lg font-bold tracking-tight text-navy sm:text-xl">
            {value}
          </p>
        )}
        <p className="text-xs text-navy/55">{label}</p>
      </div>
    </div>
  );
}

export function CaregiverDashboardView() {
  const [searchQuery, setSearchQuery] = useState("");
  const requestCounts = useCaregiverRequestsStore((state) => state.counts);
  const loadRequests = useCaregiverRequestsStore((state) => state.load);
  const requestsLoaded = useCaregiverRequestsStore((state) => state.loaded);
  const bookingItems = useCaregiverBookingsStore((state) => state.items);
  const bookingsLoaded = useCaregiverBookingsStore((state) => state.loaded);
  const loadBookings = useCaregiverBookingsStore((state) => state.load);
  const [earningsLabel, setEarningsLabel] = useState("—");
  const [recentMessages, setRecentMessages] = useState<RecentMessagePreview[]>(
    [],
  );
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [appointments, setAppointments] = useState<CaregiverAppointmentPreview[]>(
    [],
  );
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);

  useEffect(() => {
    void loadRequests({ period: "this_month" });
    void loadBookings("all");
    void (async () => {
      try {
        const [summary, threads] = await Promise.all([
          getCaregiverEarningsSummary(),
          listMessageThreads({ limit: 5 }),
        ]);
        const mapped = mapEarningsSummary(
          summary.summary as Record<string, unknown>,
        );
        setEarningsLabel(formatNaira(mapped.availableToWithdraw || mapped.available));
        setRecentMessages(
          (threads.threads ?? []).slice(0, 5).map((item) => {
            const thread = mapThreadListItem(item, "caregiver");
            return {
              id: thread.id,
              name: thread.caregiverName,
              initials: initialsFromName(thread.caregiverName),
              preview: thread.preview,
              timeLabel: thread.timeLabel,
              unread: thread.unreadCount > 0,
            };
          }),
        );
      } catch {
        setRecentMessages([]);
      } finally {
        setMessagesLoading(false);
      }
    })();
    void (async () => {
      try {
        const result = await getCaregiverAppointments(monthRange());
        setAppointments(mapCaregiverAppointments(result).slice(0, 5));
      } catch {
        setAppointments([]);
      } finally {
        setAppointmentsLoading(false);
      }
    })();
  }, [loadRequests, loadBookings]);

  const recentBookings = useMemo(
    () =>
      bookingItems.slice(0, 6).map((item) => ({
        id: item.id,
        name: item.patientName,
        avatarUrl: item.patientAvatarUrl,
        careType: item.careLabel,
        date: item.datesLabel.split("–")[0]?.trim() ?? item.datesLabel,
        time: item.startsLabel.split("·").pop()?.trim() ?? "—",
        price: item.agreedPriceLabel,
        status:
          item.listStatus === "completed"
            ? ("successful" as const)
            : ("pending" as const),
      })),
    [bookingItems],
  );

  const bookings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return recentBookings;
    return recentBookings.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.careType.toLowerCase().includes(query) ||
        item.status.toLowerCase().includes(query),
    );
  }, [searchQuery, recentBookings]);

  const upcomingCount = bookingItems.filter(
    (item) => item.listStatus === "in_progress",
  ).length;
  const completedCount = bookingItems.filter(
    (item) => item.listStatus === "completed",
  ).length;

  return (
    <CaregiverShell>
      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <CaregiverTopbar
          title="Overview"
          subtitle="Your schedule and bookings in one place."
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Upcoming care"
            value={upcomingCount ? String(upcomingCount) : "0"}
            icon={CalendarDays}
            tone="rose"
            loading={!bookingsLoaded}
          />
          <StatCard
            label="New request"
            value={String(requestCounts.pending)}
            icon={Inbox}
            tone="blue"
            loading={!requestsLoaded}
          />
          <StatCard
            label="Earnings"
            value={earningsLabel}
            icon={CreditCard}
            tone="green"
            loading={messagesLoading}
          />
          <StatCard
            label="Completed bookings"
            value={String(completedCount)}
            icon={ClipboardList}
            tone="purple"
            loading={!bookingsLoaded}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-[#E8EEF5] px-5 py-4">
              <h2 className="text-base font-semibold text-navy">
                Recent bookings
              </h2>
              <Link
                href="/caregiver/bookings"
                className="text-sm font-medium text-brand-blue hover:underline"
              >
                View all →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EEF2F7] text-xs text-navy/45">
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-3 py-3 font-medium">Caretype</th>
                    <th className="px-3 py-3 font-medium">Date</th>
                    <th className="px-3 py-3 font-medium">Time</th>
                    <th className="px-3 py-3 font-medium">Price</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {!bookingsLoaded ? (
                    <CaregiverTableRowsSkeleton columns={6} rows={5} />
                  ) : null}
                  {bookingsLoaded && bookings.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-sm text-navy/45"
                      >
                        No bookings yet.
                      </td>
                    </tr>
                  ) : null}
                  {bookings.map((booking) => {
                    const status = statusStyles(booking.status);
                    return (
                      <tr
                        key={booking.id}
                        className="border-b border-[#F1F5F9] last:border-0"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="relative size-8 overflow-hidden rounded-full bg-surface-soft">
                              <Image
                                src={booking.avatarUrl}
                                alt=""
                                fill
                                sizes="32px"
                                className="object-cover"
                              />
                            </span>
                            <span className="font-medium text-navy">
                              {booking.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-navy/70">
                          {booking.careType}
                        </td>
                        <td className="px-3 py-3 text-navy/70">{booking.date}</td>
                        <td className="px-3 py-3 text-navy/70">{booking.time}</td>
                        <td className="px-3 py-3 font-medium text-navy">
                          {booking.price}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                              status.className,
                            )}
                          >
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className="space-y-6">
            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-navy">
                  Appointment
                </h2>
                <Link
                  href="/caregiver/schedule"
                  className="text-sm font-medium text-brand-blue hover:underline"
                >
                  View calendar →
                </Link>
              </div>
              {appointmentsLoading ? (
                <CaregiverListSkeleton rows={3} />
              ) : appointments.length === 0 ? (
                <p className="py-6 text-center text-sm text-navy/45">
                  No appointments this month.
                </p>
              ) : (
                <ol className="space-y-4">
                  {appointments.map((item, index) => (
                    <li key={item.id} className="relative flex gap-3">
                      {index < appointments.length - 1 ? (
                        <span
                          className="absolute top-7 left-[5px] h-[calc(100%-0.5rem)] w-px bg-emerald-400"
                          aria-hidden
                        />
                      ) : null}
                      <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-emerald-500" />
                      <div className="min-w-0">
                        <p className="text-xs text-navy/45">{item.whenLabel}</p>
                        {item.bookingId ? (
                          <Link
                            href={`/caregiver/bookings/${item.bookingId}`}
                            className="mt-0.5 block text-sm font-semibold text-navy hover:text-brand-blue"
                          >
                            {item.name}
                          </Link>
                        ) : (
                          <p className="mt-0.5 text-sm font-semibold text-navy">
                            {item.name}
                          </p>
                        )}
                        <p className="text-xs text-navy/55">{item.careLabel}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-navy">
                  Recent Messages
                </h2>
                <Link
                  href="/caregiver/messages"
                  className="text-sm font-medium text-brand-blue hover:underline"
                >
                  View all →
                </Link>
              </div>
              {messagesLoading && recentMessages.length === 0 ? (
                <CaregiverListSkeleton rows={3} />
              ) : recentMessages.length === 0 ? (
                <p className="py-6 text-center text-sm text-navy/45">
                  No conversations yet.
                </p>
              ) : (
                <ul className="space-y-4">
                  {recentMessages.map((message) => (
                    <li key={message.id}>
                      <Link
                        href={`/caregiver/messages?thread=${encodeURIComponent(message.id)}`}
                        className="flex items-start gap-3 rounded-xl transition-colors hover:bg-[#F8FAFC]"
                      >
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-xs font-bold text-brand-blue">
                          {message.initials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-navy">
                              {message.name}
                            </p>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <p className="text-[0.6875rem] text-navy/40">
                                {message.timeLabel}
                              </p>
                              {message.unread ? (
                                <span
                                  className="size-2 rounded-full bg-brand-blue"
                                  aria-label="Unread"
                                />
                              ) : null}
                            </div>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-navy/55">
                            {message.preview}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </CaregiverShell>
  );
}
